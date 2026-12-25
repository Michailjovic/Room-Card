/**
 * room-overlay-card — MIT License (see ROC_VERSION below for the current version)
 * https://github.com/Michailjovic/Room-Card
 *
 * GENERATED FILE — assembled from src/ by `npm run assemble` (tools/assemble.js).
 * Edit the parts under src/ and re-assemble; CI fails when this file is out of date.
 */
const ROC_VERSION='8.9.0';
// 8.0.0: the user's time format from Home Assistant's profile (12 / 24 hours, else the language's);
// set from every card's hass, read by the panels' clock times (rocTO)
let ROC_TIME_FMT='';
function rocTO(o){return ROC_TIME_FMT==='12'?Object.assign({},o,{hour12:true}):(ROC_TIME_FMT==='24'?Object.assign({},o,{hourCycle:'h23'}):o);}
console.info('%c ROOM-OVERLAY-CARD %c v'+ROC_VERSION+' ','background:#3a7d5a;color:#fff;font-weight:bold;border-radius:4px 0 0 4px;padding:2px 0;','background:#222;color:#aef;border-radius:0 4px 4px 0;padding:2px 0;');
// Placeholder room sketch (v6.21.0) for the card picker preview and a freshly
// added card — the old '/local/room.webp' stub doesn't exist on anyone's
// install, so the picker showed an empty card. Treated like that old stub
// everywhere: it never counts as a real background (the editor still opens
// on its "set a background" step).
const ROC_STUB_IMG='data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 180'><rect width='320' height='180' fill='#263039'/><rect y='118' width='320' height='62' fill='#3a2f27'/><path d='M0 118h320' stroke='#151a1f' stroke-width='2'/><rect x='196' y='26' width='74' height='58' rx='3' fill='#7fb4d9' opacity='.55'/><path d='M233 26v58M196 55h74' stroke='#263039' stroke-width='3'/><ellipse cx='104' cy='152' rx='72' ry='12' fill='#4a3b30'/><rect x='38' y='92' width='104' height='34' rx='8' fill='#4f6273'/><rect x='30' y='100' width='16' height='30' rx='5' fill='#5a6f81'/><rect x='134' y='100' width='16' height='30' rx='5' fill='#5a6f81'/><circle cx='172' cy='76' r='30' fill='#ffb35c' opacity='.12'/><path d='M172 128V72' stroke='#9aa3ad' stroke-width='2'/><path d='M162 72h20l-5-14h-10z' fill='#ffb35c'/><rect x='284' y='104' width='14' height='18' rx='2' fill='#6b4f3a'/><circle cx='291' cy='98' r='12' fill='#4f7a52'/></svg>");
// prefers-reduced-motion (v6.24.0): decorative motion off — see the CSS
// block in _render() and the room-switch / parallax checks.
const rocReducedMotion=function(){try{return!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(_){return false;}};
const rocIsStubImg=function(u){return!u||u==='/local/room.webp'||u===ROC_STUB_IMG;};
// A freshly added / card-picker card (stub sketch, single room): sized by its
// aspect ratio like the editor preview instead of pinning to the viewport —
// a viewport-tall placeholder in the picker grid or on a new dashboard is
// mostly empty space.
const rocIsStubCfg=function(c){return!!c&&c.base_image===ROC_STUB_IMG&&!c.base_camera&&!(Array.isArray(c.rooms)&&c.rooms.length);};
window.customCards=window.customCards||[];
window.customCards.push({type:'room-overlay-card',name:'Room Overlay Card',description:'Room visualization with image layers, transitions and clickable zones (v'+ROC_VERSION+')',preview:true,documentationURL:'https://github.com/Michailjovic/Room-Card',
  getEntitySuggestion:function(hass,entityId){
    // HA 2026.6+: suggest this card when the user picks a camera entity
    if(entityId.split('.')[0]!=='camera')return null;
    return{config:{type:'custom:room-overlay-card',base_camera:entityId,aspect_ratio:'16/9'}};
  }});

// Element (`elements:`) fields that have their own dedicated editor input —
// shared between _elItem()'s YAML-box builder and _collectConfig()'s
// elements KEEP list so the two can't drift apart again (they did once:
// portrait:/landscape: were silently dropped on every editor save).
const EL_DEDICATED_KEYS=['id','top','bottom','left','width','height','group','nav_mini','section','tile'];

// Cockpit tile (`tile:`) fields promoted to their own dedicated editor input
// (B2, BUG_UX_ANALYSIS_v6.15.1.md §Part 2) — shared between the tile-field
// renderer and the two tile collectors (a tagged element's item.tile, and a
// section's own declared tiles) so they can't drift apart, same reasoning as
// EL_DEDICATED_KEYS above. `id`/`image`/`image_ratio`/`overlays` are handled
// entirely separately already (own inputs/editor predating this list) and are
// not repeated here. Everything else on a tile (tap_action, hold_action,
// hold_delay, double_tap_action, and any future/unknown key) is owned by the
// leftover YAML box, exactly like EL_DEDICATED_KEYS owns elements' leftovers.
const TILE_DEDICATED_KEYS=['name','entity','icon','icon_animation','active_state','state_class','value','progress','quick','tap_action','double_tap_action','hold_action'];
// Action builder types (v6.18.0) — [value, editor label]. '' = key not set;
// 'custom' = raw YAML for anything the builder doesn't model.
// Domain-filtered entity suggestion lists (v6.19.0): datalist id suffix →
// domains. A field bound to one of these only *suggests* those domains —
// anything typed is still accepted.
const ROC_ENT_LISTS={light_switch:['light','switch'],cover:['cover'],camera:['camera'],weather:['weather'],sensor:['sensor'],progress:['sensor','number','input_number']};
// Editor inputs holding an element id, one list per attribute (ids must be
// unique within their own list, per room — same rule setConfig() warns about).
// Element-id lists whose ids nothing else in the config points at — safe to
// rename with the one-click fix. Sections and groups are referenced by
// `section:` / `group:` / actions, so those only get the message.
const ROC_ID_FIXABLE=['data-z-id','data-ico-id','data-lbl-id','data-b-id','data-bl-id','data-el-id','data-g-id','data-gw-id','data-ov-id','data-vw-id'];
// "Roleta Ložnice" → "roleta_loznice": accents dropped, anything outside
// A-Za-z0-9_- collapsed to "_", lower-case.
function rocSlugId(v){
  let s=String(v||'');
  try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(_){}
  s=s.toLowerCase().replace(/[^a-z0-9_-]+/g,'_').replace(/^_+|_+$/g,'');
  return s||'item';
}
const ROC_ID_ATTRS=['data-z-id','data-ico-id','data-lbl-id','data-b-id','data-bl-id','data-el-id','data-g-id','data-grp-id','data-gw-id','data-ov-id','data-sec-id','data-vw-id'];
// Editor on a phone / narrow dialog (v6.19.0): the editor root is an
// inline-size container, so its multi-column field rows fold to two columns
// below 500 px and to one below 300 px — the inline grid styles are matched
// by attribute selector, no markup change needed.
const ROC_ED_NARROW_CSS='.roc-ed{container-type:inline-size;}'
  +'@container (max-width:500px){.roc-ed [style*="grid-template-columns:repeat(4,1fr)"],.roc-ed [style*="grid-template-columns:1fr 1fr 1fr"],.roc-ed [style*="grid-template-columns:repeat(3,1fr)"],.roc-ed [style*="grid-template-columns:2fr 1fr 1fr"]{grid-template-columns:repeat(2,minmax(0,1fr))!important;}}'
  +'@container (max-width:300px){.roc-ed [style*="grid-template-columns:repeat(4,1fr)"],.roc-ed [style*="grid-template-columns:1fr 1fr"],.roc-ed [style*="grid-template-columns:repeat(3,1fr)"],.roc-ed [style*="grid-template-columns:repeat(2,1fr)"],.roc-ed [style*="grid-template-columns:2fr 1fr"],.roc-ed [style*="grid-template-columns:1fr 2fr"]{grid-template-columns:minmax(0,1fr)!important;}}';
const ROC_ACT_TYPES=[['','— not set —'],['more-info','More info'],['toggle','Toggle'],['navigate','Navigate'],['url','Open URL'],['perform-action','Perform action'],['shared','Shared action'],['open-section','Open section'],['heating','Heating controller'],['lights','Light controller'],['close-section','Close section'],['switch-room','Switch room'],['next-room','Next room'],['prev-room','Previous room'],['follow-room','Follow room'],['toggle-group','Toggle group'],['show-group','Show group'],['hide-group','Hide group'],['none','Do nothing (none)'],['custom','Custom (YAML)']];

function escA(s){return String(s??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/'/g,'&#39;');}
// Default glyph for vacuum_widgets when no custom `icon:` is set — a compact top-down
// robot-vacuum pictogram (body, camera/lidar turret, cliff-sensor slot, cleaning-line
// marks) rather than the stock mdi:robot-vacuum glyph, which reads poorly at this
// widget's small on-screen size.
const VW_ICON_VB='0 0 222.978402 150.251297';
const VW_ICON_TRANSFORM='translate(-0.021598,150.251297) scale(0.100000,-0.100000)';
const VW_ICON_PATHS='<path d="M905 1493 c-404 -38 -778 -199 -871 -377 -16 -30 -26 -57 -24 -59 3 -2 29 -7 58 -9 l52 -5 19 43 c53 119 247 236 500 300 94 24 292 54 357 54 31 0 34 2 34 30 0 29 -2 30 -42 28 -24 -1 -61 -3 -83 -5z"/><path d="M1071 1486 c-22 -26 -2 -47 43 -44 66 5 62 57 -5 58 -15 0 -32 -6 -38 -14z"/><path d="M1198 1471 c4 -29 7 -31 46 -31 59 0 235 -27 330 -49 253 -60 454 -178 514 -301 l21 -45 56 3 c37 3 55 8 55 17 0 26 -77 126 -130 170 -159 131 -488 238 -801 261 l-96 7 5 -32z"/><path d="M850 1395 c-402 -55 -670 -213 -670 -395 0 -128 134 -244 374 -324 383 -128 920 -105 1253 53 157 75 243 171 243 271 0 181 -277 343 -677 395 -137 18 -391 18 -523 0z m403 -144 c76 -21 117 -53 149 -115 24 -48 18 -75 -26 -114 -61 -53 -136 -75 -261 -75 -117 0 -180 14 -242 56 -34 23 -63 65 -63 93 0 27 56 107 88 126 82 48 240 61 355 29z m-289 -484 c25 -41 -74 -66 -108 -28 -16 17 -16 20 0 35 22 23 93 18 108 -7z m201 6 c16 -16 16 -18 -5 -35 -33 -27 -93 -21 -105 10 -14 38 77 58 110 25z m205 2 c27 -33 -20 -65 -75 -51 -57 14 -37 66 25 66 21 0 43 -7 50 -15z"/><path d="M1041 1239 c-35 -5 -84 -18 -110 -31 -39 -20 -46 -27 -46 -53 0 -24 7 -34 40 -52 135 -74 425 -35 425 57 0 20 -47 51 -95 65 -69 18 -139 23 -214 14z"/><path d="M860 1094 c0 -31 20 -52 72 -75 47 -21 67 -24 183 -24 111 0 137 3 175 21 54 25 80 49 80 74 0 17 -6 15 -62 -13 -60 -31 -65 -32 -193 -32 -128 0 -133 1 -193 32 -48 24 -62 28 -62 17z"/><path d="M7 1013 c-4 -3 -7 -117 -7 -252 0 -289 2 -297 103 -395 332 -323 1204 -406 1758 -167 129 56 194 97 267 169 100 100 102 104 102 394 l0 247 -37 7 c-47 9 -87 -12 -91 -47 -4 -32 13 -46 64 -57 l39 -8 -75 -75 c-88 -88 -215 -158 -383 -214 -488 -159 -1180 -103 -1544 127 -56 35 -173 148 -173 166 0 4 14 9 31 10 17 1 40 7 50 13 26 13 24 54 -3 73 -22 16 -89 22 -101 9z m1186 -583 c26 -29 27 -35 27 -136 l0 -106 -34 -34 c-26 -26 -42 -34 -71 -34 -82 0 -105 39 -105 181 l0 101 35 35 c32 32 39 35 78 30 30 -4 50 -15 70 -37z"/><path d="M1077 402 c-13 -14 -17 -39 -17 -110 0 -98 11 -122 54 -122 44 0 56 28 56 128 0 83 -2 92 -22 106 -29 21 -51 20 -71 -2z"/><path d="M2018 236 c-16 -12 -14 -14 21 -24 51 -16 68 -15 75 3 11 30 -63 47 -96 21z"/><path d="M195 235 c-5 -2 -22 -6 -37 -9 -19 -4 -28 -13 -28 -26 0 -23 16 -25 90 -9 l52 11 -31 19 c-17 10 -32 19 -34 18 -1 0 -6 -2 -12 -4z"/><path d="M1913 182 c-17 -11 93 -93 113 -85 24 9 16 28 -25 61 -40 32 -65 39 -88 24z"/><path d="M256 145 c-47 -37 -58 -61 -31 -71 21 -8 130 86 113 97 -22 14 -33 10 -82 -26z"/><path d="M386 84 c-7 -68 -3 -84 19 -84 17 0 23 20 27 84 2 42 -1 50 -19 57 -19 7 -21 3 -27 -57z"/><path d="M1813 143 c-23 -9 -11 -111 14 -120 28 -11 35 12 23 71 -11 56 -14 59 -37 49z"/><path d="M501 89 c9 -13 22 -34 30 -46 17 -28 49 -31 49 -4 0 27 -30 59 -65 67 -29 7 -29 7 -14 -17z"/><path d="M1624 76 c-18 -14 -18 -15 -1 -21 9 -4 24 -2 32 5 33 28 5 42 -31 16z"/>';
function vwIconHtml(vw){
  if(vw.icon)return'<ha-icon data-vwi="'+escA(vw.id)+'" class="vw-icon" icon="'+escA(vw.icon)+'" style="--mdc-icon-size:56%;width:56%;height:56%;position:relative;z-index:2;color:#fff;pointer-events:none;"></ha-icon>';
  return'<svg data-vwi="'+escA(vw.id)+'" class="vw-icon" viewBox="'+VW_ICON_VB+'" style="width:56%;height:56%;position:relative;z-index:2;pointer-events:none;overflow:visible;"><g transform="'+VW_ICON_TRANSFORM+'" fill="#fff">'+VW_ICON_PATHS+'</g></svg>';
}
// Escape a value for use inside a CSS attribute selector [data-x="..."]
function escSel(s){return(typeof CSS!=='undefined'&&CSS.escape)?CSS.escape(String(s)):String(s).replace(/["\\\]]/g,'\\$&');}
// Escape single quotes for CSS url('...') contexts
function escUrl(s){return String(s??'').replace(/'/g,'%27');}
// v6.25.0: high-quality downscaled copies of images for nav thumbnails.
// A photo or overlay drawn ~10x smaller than its file lets the browser's fast
// scaler alias fine detail (thin parallel lines: underfloor-heating pipes,
// slats, tiles) into false diagonal patterns (moire). Every image a thumbnail
// shows is resampled ONCE with a proper filter to the size it is really drawn
// at and served from a blob: URL. Only thumbnails use this — the full-size
// card always gets the original file. Unsupported/failed → the original URL.
const ROC_HQ_NAT=new Map();   // url → {w,h} | null (probing) | false (give up)
const ROC_HQ=new Map();       // url|W → blob URL | null (in progress)
const ROC_HQ_WAIT=new Map();  // key → [callbacks]
const ROC_HQ_Q=[];let ROC_HQ_RUN=0;
function rocHqPump(){
  while(ROC_HQ_RUN<2&&ROC_HQ_Q.length){ // two at a time: decoding a 2k image is not free on a wall tablet
    const job=ROC_HQ_Q.shift();ROC_HQ_RUN++;
    Promise.resolve().then(job).catch(function(){}).then(function(){ROC_HQ_RUN--;rocHqPump();});
  }
}
function rocHqWait(key,cb){if(!cb)return;const l=ROC_HQ_WAIT.get(key);if(l)l.push(cb);else ROC_HQ_WAIT.set(key,[cb]);}
function rocHqFire(key){const l=ROC_HQ_WAIT.get(key);ROC_HQ_WAIT.delete(key);if(l)l.forEach(function(f){try{f();}catch(_){}});}
function rocHqTarget(nat,devW,devH){
  const sc=Math.max(devW/nat.w,devH/nat.h);  // background-size: cover
  if(!(sc<0.5))return 0;                     // ≤2x smaller: the browser's own filter is fine
  return Math.max(16,Math.ceil(nat.w*sc/16)*16); // 16-px buckets — a 1-px resize never re-samples
}
async function rocHqResize(bmp,W,H){
  let src=bmp;
  try{
    src=await createImageBitmap(bmp,0,0,bmp.width,bmp.height,{resizeWidth:W,resizeHeight:H,resizeQuality:'high'});
  }catch(_){
    // No resize options (older Safari): halve step by step on a canvas — each
    // ≤2x step is filtered properly, unlike one big jump.
    let cw=bmp.width,ch=bmp.height,cur=bmp;
    while(cw/2>=W){
      cw=Math.round(cw/2);ch=Math.round(ch/2);
      const k=document.createElement('canvas');k.width=cw;k.height=ch;
      const kx=k.getContext('2d');kx.imageSmoothingEnabled=true;kx.imageSmoothingQuality='high';kx.drawImage(cur,0,0,cw,ch);cur=k;
    }
    src=cur;
  }
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const cx=cv.getContext('2d');cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';cx.drawImage(src,0,0,W,H);
  if(src!==bmp&&src.close)try{src.close();}catch(_){}
  // WebP (7.0.0-beta.4): a PNG of a photo is 3–5x bigger in memory and the overlays keep their
  // alpha in WebP too; PNG only where the browser cannot encode WebP
  let blob=await new Promise(function(res){try{cv.toBlob(res,'image/webp',0.92);}catch(_){res(null);}});
  if(!blob||blob.type!=='image/webp')blob=await new Promise(function(res){cv.toBlob(res,'image/png');});
  return blob?URL.createObjectURL(blob):null;
}
// A few sizes per image, the least recently ASKED FOR goes first (7.0.2). It was "two, oldest
// goes": with three card instances of different sizes on one page (or a dashboard, the studio's
// canvas and an overview) each new size freed a blob another instance was still showing, and
// that instance then made its own again — at the cost of someone else's.
const ROC_HQ_MAX=4;
const ROC_HQ_SIZES=new Map(); // url → [key, …]
const ROC_HQ_USED=new Map();  // key → when it was last asked for
function rocHqKeep(url,key){
  const l=ROC_HQ_SIZES.get(url)||[];l.push(key);ROC_HQ_USED.set(key,Date.now());
  while(l.length>ROC_HQ_MAX){
    let oi=0;for(let i=1;i<l.length-1;i++)if((ROC_HQ_USED.get(l[i])||0)<(ROC_HQ_USED.get(l[oi])||0))oi=i; // never the one just made
    const old=l.splice(oi,1)[0],u=ROC_HQ.get(old);ROC_HQ.delete(old);ROC_HQ_USED.delete(old);if(u)try{URL.revokeObjectURL(u);}catch(_){}
  }
  ROC_HQ_SIZES.set(url,l);
}
// An animated picture (WebP, GIF, APNG, AVIF) from its first bytes: a resampled copy would be one still frame (pure)
function rocHqAnimated(b){
  const at=function(i,s){for(let k=0;k<s.length;k++)if(b[i+k]!==s.charCodeAt(k))return false;return true;};
  if(at(0,'GIF8'))return true;
  if(at(0,'RIFF')&&at(8,'WEBP'))return at(12,'VP8X')&&!!(b[20]&2);
  if(at(4,'ftyp'))return at(8,'avis');
  if(b[0]===137&&at(1,'PNG')){ // the chunks before the picture's data
    const n=function(i){return b[i]*16777216+(b[i+1]<<16)+(b[i+2]<<8)+b[i+3];};
    for(let i=8;i+8<=b.length;i+=12+n(i)){if(at(i+4,'acTL'))return true;if(at(i+4,'IDAT'))return false;}
  }
  return false;
}
// One job per (url, size): fetch + decode ONCE — the natural size is learned from the same
// bitmap that is resampled (7.0.0-beta.4: the first sight of an image used to download and
// decode it a second time just to read its size).
function rocHqJob(url,devW,devH,key){
  ROC_HQ_Q.push(async function(){
    let bmp=null,k=key;
    try{
      const r=await fetch(url,{credentials:'same-origin'});if(!r.ok)throw 0;
      const bl=await r.blob();
      if(rocHqAnimated(new Uint8Array(await bl.slice(0,65536).arrayBuffer())))throw 0; // 8.8.2: it goes on moving, as it is
      bmp=await createImageBitmap(bl);
      const nat={w:bmp.width,h:bmp.height};ROC_HQ_NAT.set(url,nat);
      const W=rocHqTarget(nat,devW,devH);
      if(W){
        k=url+'|'+W;
        if(!ROC_HQ.get(k)){
          const u=await rocHqResize(bmp,W,Math.max(1,Math.round(nat.h*W/nat.w)));
          if(u){ROC_HQ.set(k,u);rocHqKeep(url,k);}else ROC_HQ_NAT.set(url,false);
        }
      }
    }catch(_){ROC_HQ_NAT.set(url,false);}
    finally{
      if(bmp&&bmp.close)try{bmp.close();}catch(_){}
      if(key&&key!==k&&ROC_HQ.get(key)===null)ROC_HQ.delete(key);
      rocHqFire(key||('n|'+url));if(k&&k!==key)rocHqFire(k);
    }
  });
  rocHqPump();
}
// devW/devH: device-pixel size of the box the image covers. Returns the HQ
// blob URL when it is ready; otherwise the original URL, queues the work and
// calls onReady once it lands.
function rocHqUrl(url,devW,devH,onReady){
  url=String(url||'');
  if(!url||!(devW>0)||!(devH>0)||/^(data|blob):/i.test(url)||typeof createImageBitmap!=='function'||typeof fetch!=='function'||typeof URL==='undefined'||!URL.createObjectURL)return url;
  const nat=ROC_HQ_NAT.get(url);
  if(nat===false)return url;
  if(nat===null){rocHqWait('n|'+url,onReady);return url;}
  if(nat){
    const W=rocHqTarget(nat,devW,devH);if(!W)return url;
    const key=url+'|'+W,got=ROC_HQ.get(key);
    if(got){ROC_HQ_USED.set(key,Date.now());return got;}
    rocHqWait(key,onReady);
    if(got===undefined){ROC_HQ.set(key,null);rocHqJob(url,devW,devH,key);}
    return url;
  }
  // First sight: one job learns the size and makes the copy for this box in the same pass.
  ROC_HQ_NAT.set(url,null);rocHqWait('n|'+url,onReady);
  rocHqJob(url,devW,devH,null);
  return url;
}
// Parse an aspect ratio: number, numeric string, or "W/H" → ratio (w/h) or null
function rocRatio(r){
  if(r==null||r==='')return null;
  if(typeof r==='number')return r>0?r:null;
  const p=String(r).trim().split('/');
  if(p.length===2){const w=parseFloat(p[0]),h=parseFloat(p[1]);return(w>0&&h>0)?w/h:null;}
  const n=parseFloat(p[0]);return n>0?n:null;
}
// Deep clone — native structuredClone with JSON fallback for old webviews
const rocClone=typeof structuredClone==='function'?structuredClone:function(o){return JSON.parse(JSON.stringify(o));};
// Editor "Duplicate" buttons: find a free id starting from baseId+'_2' (the
// original suffix scheme), bumping the number until it doesn't collide with
// any existing id in `arr`. Duplicating the same item twice used to always
// produce baseId+'_2' both times — the second copy then silently never
// updated (_render() caches elements by id via querySelector, so only the
// first match is ever found).
function rocDupId(baseId,arr){
  let n=2,id=baseId+'_'+n;
  while(arr.some(function(x){return x&&x.id===id;})){n++;id=baseId+'_'+n;}
  return id;
}
// Config warnings are printed once per page, not once per setConfig: every
// nav.live mini and every room switch re-runs setConfig on the same config,
// which used to repeat the same line dozens of times (v6.16.0).
const ROC_WARNED=new Set();
// Lists written as a single object (7.0.0-beta.4). `gauges: {id: g, …}` or
// `brightness_model: {source: {entity: …}}` is an easy YAML slip; it used to throw inside the
// render and leave an empty card. Wrapped into a one-item list instead (with one warning), on a
// copy — the config object Home Assistant handed in is never touched.
const ROC_LIST_KEYS=['overlays','zones','badges','icons','labels','gauges','vacuum_widgets','glows','blinds','elements','groups','filter_conditions','base_image_conditions','cards_above','cards_below','chips'];
// Empty list items (8.0.4): a lone `-` in YAML is a null in the list, and one of them used to take the
// whole page down ("Cannot read properties of null"). They are left out, with one warning that says
// where. Embedded cards' own configs are not touched, nor is `rooms` (its order is the room index).
const ROC_FOREIGN_KEYS=new Set(['card','cards','content','data','target','card_mod']);
function rocDropEmpty(v,where){
  if(!v||typeof v!=='object')return v;
  if(Array.isArray(v)){
    let l=v;
    if(where!=='rooms'&&v.some(function(x){return x==null;})){
      rocWarnOnce('[room-overlay-card] '+(where||'config')+' has an empty item — left out');
      l=v.filter(function(x){return x!=null;});
    }
    let ch=l!==v;const n=l.map(function(x,i){const y=rocDropEmpty(x,where+'['+i+']');if(y!==x)ch=true;return y;});
    return ch?n:v;
  }
  let o=v;
  for(const k in v){
    if(ROC_FOREIGN_KEYS.has(k))continue;
    const y=rocDropEmpty(v[k],where?where+'.'+k:k);
    if(y!==v[k]){if(o===v)o=Object.assign({},v);o[k]=y;}
  }
  return o;
}
function rocNormLists(cfg){
  if(!cfg||typeof cfg!=='object')return cfg;
  cfg=rocDropEmpty(cfg,'');
  let out=cfg;
  const fix=function(holder,key,where){
    const v=holder[key];
    if(v&&typeof v==='object'&&!Array.isArray(v)){
      rocWarnOnce('[room-overlay-card] '+where+key+' should be a list — read as a list of one item');
      return[v];
    }
    return null;
  };
  const room=function(r,where){
    let rr=r;
    for(const k of ROC_LIST_KEYS){const f=fix(rr,k,where);if(f){if(rr===r)rr=Object.assign({},r);rr[k]=f;}}
    const bm=rr.brightness_model;
    if(bm&&typeof bm==='object'){const f=fix(bm,'source',where+'brightness_model.');if(f){if(rr===r)rr=Object.assign({},r);rr.brightness_model=Object.assign({},bm,{source:f});}}
    return rr;
  };
  out=room(cfg,'');
  if(Array.isArray(out.rooms)){
    let changed=false;const rs=out.rooms.map(function(r,i){if(!r||typeof r!=='object')return r;const n=room(r,'rooms['+i+'].');if(n!==r)changed=true;return n;});
    if(changed){if(out===cfg)out=Object.assign({},cfg);out.rooms=rs;}
  }else if(out.rooms&&typeof out.rooms==='object'){
    rocWarnOnce('[room-overlay-card] rooms should be a list — read as a list of one room');
    if(out===cfg)out=Object.assign({},cfg);out.rooms=[room(out.rooms,'rooms[0].')];
  }
  return out;
}
function rocWarnOnce(msg){if(ROC_WARNED.has(msg))return;ROC_WARNED.add(msg);try{console.warn(msg);}catch(_){}}
function setSt(el,prop,val){if(el&&el.style[prop]!==val)el.style[prop]=val;}
// lock_aspect: size a fixed-design-aspect stage to COVER the (per-tier) box,
// centered. Elements live on this stage → glued to the image, identical across
// tiers; the per-tier aspect_ratio only changes how much is cropped.
// align (v6.14.0): 'top'|'center'(default)|'bottom' — where the stage sits
// vertically when it doesn't exactly fill the box (contain's letterbox gap,
// or cover's crop overflow). Horizontal stays centered either way — the
// vertical case is the one a taller-than-needed box (e.g. layout.height:
// fill's 1fr image row) actually produces.
function rocStageTop(boxH,h,align){
  return align==='top'?0:align==='bottom'?(boxH-h):(boxH-h)/2;
}
function coverStage(boxW,boxH,da,align){
  if(!(da>0)||!(boxW>0)||!(boxH>0))return null;
  let w,h;
  if(boxW/boxH>=da){w=boxW;h=boxW/da;}else{h=boxH;w=boxH*da;}
  return{w:w,h:h,left:(boxW-w)/2,top:rocStageTop(boxH,h,align)};
}
// Truthiness for template visibility results (render_template returns native types)
function tmplTruthy(v){
  if(v===true)return true;
  if(v===false||v===null||v===undefined)return false;
  const s=String(v).trim().toLowerCase();
  return!(s===''||s==='false'||s==='off'||s==='no'||s==='0'||s==='none'||s==='unknown'||s==='unavailable');
}
// Localized relative time ("5 minutes ago") for label format: relative
function relTime(ts,lang){
  const d=new Date(ts);
  if(isNaN(d.getTime()))return String(ts??'');
  let s=Math.round((d.getTime()-Date.now())/1000);
  const a=Math.abs(s);
  let v,u;
  if(a<60){v=s;u='second';}
  else if(a<3600){v=Math.trunc(s/60);u='minute';}
  else if(a<86400){v=Math.trunc(s/3600);u='hour';}
  else{v=Math.trunc(s/86400);u='day';}
  try{return new Intl.RelativeTimeFormat(lang||'en',{numeric:'auto'}).format(v,u);}
  catch(_){return(s<0?'-':'+')+Math.abs(v)+' '+u;}
}
// ---- Layout profiles (v4) ----------------------------------------------------
// Two profiles chosen by the SHAPE of the available viewport (w/h ratio), not by
// device type: ratio < threshold → portrait, else landscape. See LAYOUT.md.
const ROC_PROFILES=['portrait','landscape'];
const ROC_LEGACY_TIERS=['mobile','tablet','desktop','ultrawide'];
function rocBrowserId(){try{return window.browser_mod?.browserID||window.browser_mod?.browser_id||'';}catch(_){return'';}}
// Active profile: layout.orientation force ('portrait'|'landscape'), per-device
// map {by_browser:{<browser_mod id>:profile},default:...}, or 'auto' by ratio.
function rocProfile(cfg,w,h){
  const l=(cfg&&cfg.layout)||{};
  let o=l.orientation||'auto';
  if(o&&typeof o==='object'){
    const bb=o.by_browser||{};
    o=bb[rocBrowserId()]||o.default||'auto';
  }
  if(o==='portrait'||o==='landscape')return o;
  const th=(typeof l.threshold==='number'&&l.threshold>0)?l.threshold:1.0;
  if(!(w>0)||!(h>0))return'landscape';
  return(w/h<th)?'portrait':'landscape';
}
// Merge a per-item profile override block over the base item.
// Legacy v3 blocks still merge: mobile→portrait, desktop/ultrawide/tablet→landscape.
function tApply(it,profile){
  if(!it||!profile)return it;
  const o=it[profile]||(profile==='portrait'?it.mobile:(it.desktop||it.ultrawide||it.tablet))||null;
  return o?Object.assign({},it,o):it;
}
// Resolve a scalar that may be a per-profile object {portrait,landscape}.
// Legacy v3 per-tier objects resolve too (mobile→portrait, desktop→landscape).
function tVal(val,profile){
  if(val==null||typeof val!=='object'||Array.isArray(val))return val;
  const want=profile||'landscape';
  if(val[want]!=null)return val[want];
  const legacy=want==='portrait'?['mobile','tablet']:['desktop','ultrawide','tablet'];
  for(const k of legacy)if(val[k]!=null)return val[k];
  const other=want==='portrait'?'landscape':'portrait';
  if(val[other]!=null)return val[other];
  for(const k of ROC_LEGACY_TIERS)if(val[k]!=null)return val[k];
  return undefined;
}
// A grid track: number → '%', string passes through ('12%', '1fr', 'auto').
function rocTrack(v){return typeof v==='number'?v+'%':String(v);}
// grid-row / grid-column value: 3 → '3', '1/6' passes through.
function rocLine(v){return v==null?'auto':String(v);}
// Grid-row span helpers — shared by the layout fit, intrinsic-row detection
// and anything else that reasons about row placement ('3' → 3..4, '3/6' → 3..6).
function rocRowStart(v){return parseInt(String(v==null?1:v).split('/')[0],10)||1;}
function rocRowEnd(v){const p=String(v==null?1:v).split('/');return p.length>1?(parseInt(p[1],10)||1):rocRowStart(v)+1;}
// Layout definition for the given profile (null when not configured).
function rocProfileDef(cfg,profile){
  const l=(cfg&&cfg.layout)||{};
  return l[profile]||null;
}
// The grid of a page that fills the card but keeps the room strip (the floor plan, v8.6.1): the strip where the
// profile puts it and as big as there, the page on everything else. null: the profile places no strip. (pure)
function rocPageDef(lp){
  const p=lp&&lp.place;if(!p||!p.nav||!p.image)return null;
  const T=function(list,key,def){
    const src=Array.isArray(list)&&list.length?list:['100%'],on=function(pl,i){const v=pl[key]!=null?pl[key]:def,a=rocRowStart(v);let b=rocRowEnd(v);if(b<0)b=src.length+2+b;return i+1>=a&&i+1<b;};
    // a track of the strip alone keeps its size, the page's own grow, what is left empty goes
    return src.map(function(t,i){return on(p.image,i)?'minmax(0,1fr)':(on(p.nav,i)&&!/fr$/.test(String(t))?t:'auto');});
  };
  return{rows:T(lp.rows,'row',1),columns:T(lp.columns,'col',1),gap:lp.gap,place:{nav:p.nav,image:p.image}};
}
// Grid container CSS for one profile definition.
function rocGridCss(lp,gap){
  const cols=(Array.isArray(lp.columns)&&lp.columns.length?lp.columns:['100%']).map(rocTrack).join(' ');
  const rows=(Array.isArray(lp.rows)&&lp.rows.length?lp.rows:['100%']).map(rocTrack).join(' ');
  return'display:grid;width:100%;height:100%;align-content:start;grid-template-columns:'+cols+';grid-template-rows:'+rows+';'+(gap?'gap:'+gap+';':'')+'box-sizing:border-box;';
}
// Region wrapper style from its placement entry {row,col,overflow,align}.
function rocRegionCss(pl){
  const ov=(pl&&pl.overflow==='auto')?'auto':'hidden';
  let st='grid-row:'+rocLine(pl&&pl.row)+';grid-column:'+rocLine(pl&&(pl.col!=null?pl.col:1))+';overflow:'+ov+';position:relative;min-width:0;min-height:0;';
  if(pl&&pl.align&&pl.align!=='stretch')st+='align-self:'+pl.align+';';
  return st;
}
// Editor-only: illustrative mini preview of a layout profile's grid — NOT used
// by the real card render path. Reuses rocGridCss/rocRegionCss so the little
// diagram always matches the actual CSS Grid semantics (grid-line row/col
// syntax etc.), just at editor-form scale, purely as a visual aid while typing.
const ROC_LY_REGIONS=[['nav','Nav','#4f8cff'],['cards_above','Cards ↑','#8a6dff'],['image','Image','#2ecc71'],['lights','Lights','#f5a623'],['cards_below','Cards ↓','#e17055'],['cover','Cover','#00b8d9']];
function rocLyPreviewHtml(lp){
  lp=lp||{};
  const gridCss=rocGridCss(lp,lp.gap);
  let inner='';
  ROC_LY_REGIONS.forEach(function(r){
    const rg=r[0],label=r[1],color=r[2];
    const pl=lp.place&&lp.place[rg];
    if(!pl)return;
    inner+='<div style="'+escA(''+rocRegionCss(pl)+'background:'+color+'2b;border:1px solid '+color+';border-radius:3px;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;color:'+color+';min-height:12px;overflow:hidden;padding:1px;text-align:center;line-height:1.1;')+'">'+label+'</div>';
  });
  if(!inner)inner='<div style="grid-column:1;grid-row:1;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--secondary-text-color);">No regions placed yet</div>';
  return '<div style="'+escA(''+gridCss+'height:100%;')+'">'+inner+'</div>';
}
// True when the image region sits on an 'auto' row — the image box then sizes
// itself from the design aspect (CSS aspect-ratio on .wrap): exact fit, no crop,
// no letterbox, and rows above/below pack tightly around it.
function rocImgAutoRow(lp){
  const pl=lp&&lp.place&&lp.place.image;
  if(!pl)return false;
  const rows=Array.isArray(lp.rows)&&lp.rows.length?lp.rows:['100%'];
  return rows[rocRowStart(pl.row)-1]==='auto';
}
// Dock orientation for the cover region — derived from the grid DEFINITION,
// not from measuring the box ('auto' tracks size to content, so measuring is
// circular: a vertical rail makes the row tall → looks vertical forever).
// Horizontal when the region sits in ONE row across the FULL grid width
// (top/bottom bar); vertical otherwise (side column, row span).
// place.cover.direction: horizontal|vertical overrides.
function rocCoverHoriz(lp){
  const pl=lp&&lp.place&&lp.place.cover;
  if(!pl)return false;
  if(pl.direction==='horizontal')return true;
  if(pl.direction==='vertical')return false;
  if(String(pl.row==null?'':pl.row).indexOf('/')>=0)return false; // spans rows → tall
  const nCols=(Array.isArray(lp.columns)&&lp.columns.length)||1;
  if(nCols<=1)return true; // single-column grid → full-width bar
  const colStr=String(pl.col==null?1:pl.col);
  if(colStr.indexOf('/')>=0){
    const pcs=colStr.split('/');
    return(parseInt(pcs[0],10)||1)<=1&&(parseInt(pcs[1],10)||0)>=nCols+1; // spans all columns
  }
  return false; // one column of a multi-column grid → side rail
}
// contain counterpart of coverStage — image letterboxed inside the box.
function containStage(boxW,boxH,da,align){
  if(!(da>0)||!(boxW>0)||!(boxH>0))return null;
  let w,h;
  if(boxW/boxH>=da){h=boxH;w=boxH*da;}else{w=boxW;h=boxW/da;}
  return{w:w,h:h,left:(boxW-w)/2,top:rocStageTop(boxH,h,align)};
}
// Approximate colour temperature (Kelvin) → RGB (Tanner Helland, compact)
function kelvinToRgb(k){
  k=Math.max(1000,Math.min(12000,k))/100;
  let r,g,b;
  r=k<=66?255:Math.min(255,Math.max(0,329.7*Math.pow(k-60,-0.1332)));
  g=k<=66?Math.min(255,Math.max(0,99.47*Math.log(k)-161.12)):Math.min(255,Math.max(0,288.12*Math.pow(k-60,-0.0755)));
  b=k>=66?255:(k<=19?0:Math.min(255,Math.max(0,138.52*Math.log(k-10)-305.04)));
  return[Math.round(r),Math.round(g),Math.round(b)];
}
// CSS filter chain that tints a (grayscale-ish) overlay PNG toward a target RGB
function tintFilter(rgb){
  const r=rgb[0]/255,g=rgb[1]/255,b=rgb[2]/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b);
  let h=0,sat=0;const l=(mx+mn)/2;
  if(mx!==mn){
    const d=mx-mn;
    sat=l>0.5?d/(2-mx-mn):d/(mx+mn);
    h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);
    h*=60;
  }
  return'sepia(1) saturate('+Math.max(0.2,sat*3).toFixed(2)+') hue-rotate('+Math.round(h-38)+'deg) brightness('+(0.6+l*0.9).toFixed(2)+')';
}
// ---- Light glow (v6.6.0) ------------------------------------------------
// A light-spill layer painted over the photo with mix-blend-mode: the colour
// comes from the light's own rgb_color / colour temperature, the strength from
// its brightness. Deliberately gradient-only -- no filter: blur(). Stacking a
// filter on a blended layer is the compositing combination that caused the
// v6.5.1 vacuum-widget repaint bug on tablet WebViews; the soft edge is made
// with gradient stops instead, which composites cleanly everywhere.
const GLOW_STOPS={
  soft:[[0,0.85],[40,0.35],[72,0]],
  tight:[[0,1],[22,0.5],[55,0]],
  wide:[[0,0.6],[55,0.22],[100,0]]
};
const GLOW_DEFAULT_RGB=[255,180,110];
// Accepts #rgb / #rrggbb / rgb(...) / "r,g,b" / "2700K"; null = derive from the entity
function glowParseColor(v){
  if(v==null)return null;
  if(Array.isArray(v)&&v.length>=3)return[+v[0],+v[1],+v[2]];
  const t=String(v).trim();
  if(!t||t==='auto')return null;
  let m=t.match(/^#?([0-9a-f]{6})$/i);
  if(m)return[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)];
  m=t.match(/^#?([0-9a-f]{3})$/i);
  if(m)return[parseInt(m[1][0]+m[1][0],16),parseInt(m[1][1]+m[1][1],16),parseInt(m[1][2]+m[1][2],16)];
  m=t.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if(m)return[Math.round(+m[1]),Math.round(+m[2]),Math.round(+m[3])];
  m=t.match(/^(\d+)\s*,\s*(\d+)\s*,\s*(\d+)$/);
  if(m)return[+m[1],+m[2],+m[3]];
  m=t.match(/^(\d{3,5})\s*k$/i);
  if(m)return kelvinToRgb(parseInt(m[1],10));
  return null;
}
function glowRgb(g,st){
  const fixed=glowParseColor(g.color);
  if(fixed)return fixed;
  const a=st&&st.attributes;
  if(a){
    if(Array.isArray(a.rgb_color)&&a.rgb_color.length>=3)return a.rgb_color;
    if(a.color_temp_kelvin)return kelvinToRgb(a.color_temp_kelvin);
    if(a.color_temp)return kelvinToRgb(Math.round(1e6/a.color_temp));
  }
  return glowParseColor(g.fallback_color)||GLOW_DEFAULT_RGB;
}
function glowBg(g,rgb){
  const c=rgb[0]+','+rgb[1]+','+rgb[2];
  const stops=(GLOW_STOPS[g.falloff]||GLOW_STOPS.soft).map(function(p){
    return'rgba('+c+','+p[1]+') '+p[0]+'%';
  }).join(',');
  if(g.shape==='wash'){
    // Directional spill: an ellipse anchored on the edge the light comes FROM,
    // so it fades on every side. A plain linear-gradient would leave hard
    // vertical seams down the box -- light does not have straight edges.
    let a=g.angle==null?180:(typeof g.angle==='number'?g.angle:parseFloat(g.angle));
    if(isNaN(a))a=180;
    const rad=a*Math.PI/180;
    const x=Math.round(50-50*Math.sin(rad)),y=Math.round(50+50*Math.cos(rad));
    return'radial-gradient(ellipse farthest-side at '+x+'% '+y+'%,'+stops+')';
  }
  return'radial-gradient('+(g.shape==='ellipse'?'ellipse':'circle')+' closest-side,'+stops+')';
}
// ---- Overlay transform engine (v6.7.0) ----------------------------------
// Maps an entity onto a CSS transform, so an overlay PNG can swing, slide, tilt
// or spin instead of only fading. One declarative block for every moving part
// (door, window, garage, drawer, oven flap, fan) instead of a hand-written
// renderer per thing, which is how blinds, the vacuum icon and glow each ended
// up with their own animation code.
const TF_SPIN_AXIS={z:'roc-tf-spin',x:'roc-tf-spin-x',y:'roc-tf-spin-y'};
// 'perspective(800px) rotateY(-72deg)' -> [{fn:'perspective',args:['800px']},…]
function tfSplit(str){
  const out=[],re=/([a-zA-Z]+)\(([^)]*)\)/g;let m;
  while((m=re.exec(String(str==null?'':str))))out.push({fn:m[1],args:m[2].split(',').map(function(a){return a.trim();})});
  return out;
}
function tfLerpArg(a,b,t){
  const ra=/^(-?[\d.]+)(.*)$/.exec(a||''),rb=/^(-?[\d.]+)(.*)$/.exec(b||'');
  if(!ra||!rb)return t<0.5?a:b;
  const unit=ra[2]||rb[2]||'';
  const v=parseFloat(ra[1])+(parseFloat(rb[1])-parseFloat(ra[1]))*t;
  return v.toFixed(3).replace(/\.?0+$/,'')+unit;
}
// Interpolates two transform strings argument by argument. Both sides must list
// the same functions in the same order (rotateY→rotateY); anything else snaps
// at the midpoint rather than producing a nonsense transform.
function tfLerp(from,to,t){
  const fa=tfSplit(from),ta=tfSplit(to);
  if(!fa.length)return to;
  if(!ta.length)return from;
  if(fa.length!==ta.length)return t<0.5?from:to;
  const out=[];
  for(let i=0;i<fa.length;i++){
    if(fa[i].fn!==ta[i].fn)return t<0.5?from:to;
    const args=[],len=Math.max(fa[i].args.length,ta[i].args.length);
    for(let j=0;j<len;j++)args.push(tfLerpArg(fa[i].args[j]===undefined?'0':fa[i].args[j],ta[i].args[j]===undefined?'0':ta[i].args[j],t));
    out.push(fa[i].fn+'('+args.join(', ')+')');
  }
  return out.join(' ');
}
// -> {transform, animation} ('animation' is null unless this is a spin block,
// so the overlay's own pulse/blink keeps its animation slot).
function tfResolve(tf,st){
  if(!tf)return null;
  const persp=tf.perspective?('perspective('+tf.perspective+') '):'';
  const off=!st||st.state==='off'||st.state==='unavailable'||st.state==='unknown';
  const raw=st?(tf.attribute?(st.attributes?st.attributes[tf.attribute]:undefined):st.state):undefined;
  if(tf.spin){
    // The value drives SPEED, not a position: full scale = min_duration.
    const sp=(tf.spin===true)?{}:tf.spin;
    const num=Number(raw);
    const lo=sp.min_value==null?0:Number(sp.min_value),hi=sp.max_value==null?100:Number(sp.max_value);
    const frac=isNaN(num)?1:Math.max(0,Math.min(1,(num-lo)/((hi-lo)||1)));
    const dmin=parseFloat(sp.min_duration==null?'0.35s':sp.min_duration)||0.35;
    const dmax=parseFloat(sp.max_duration==null?'2.5s':sp.max_duration)||2.5;
    const dur=dmax-(dmax-dmin)*frac;
    const name=TF_SPIN_AXIS[sp.axis||'z']||TF_SPIN_AXIS.z;
    return{transform:'',animation:(off||(!isNaN(num)&&frac<=0))?'none':(name+' '+dur.toFixed(2)+'s linear infinite'+(sp.reverse?' reverse':''))};
  }
  if(tf.from&&tf.to){
    const num=Number(raw);
    const v0=Number(tf.from.value==null?0:tf.from.value),v1=Number(tf.to.value==null?100:tf.to.value);
    let t=isNaN(num)?0:(num-v0)/((v1-v0)||1);
    t=Math.max(0,Math.min(1,t));
    return{transform:persp+tfLerp(tf.from.transform||'none',tf.to.transform||'none',t),animation:null};
  }
  if(tf.map){
    const key=raw==null?'':String(raw);
    const val=(tf.map[key]!==undefined)?tf.map[key]:tf.map['*'];
    return{transform:val?(persp+val):'none',animation:null};
  }
  return null;
}
// ---- v3 → v4 auto-migration ---------------------------------------------------
// Configs without a layout: block are converted in memory on load (clean cut —
// the 4-tier engine is gone). The editor offers saving the migrated config.
const ROC_ELEMENT_KEYS=['overlays','zones','badges','elements','icons','labels','gauges','vacuum_widgets','glows','blinds','groups'];
function rocMigScalar(v){
  if(v==null||typeof v!=='object'||Array.isArray(v))return v;
  if(v.portrait!=null||v.landscape!=null)return v;
  const p=v.mobile!=null?v.mobile:(v.tablet!=null?v.tablet:(v.desktop!=null?v.desktop:v.ultrawide));
  const l=v.desktop!=null?v.desktop:(v.ultrawide!=null?v.ultrawide:(v.tablet!=null?v.tablet:v.mobile));
  if(p!=null&&l!=null&&p===l)return p;
  const o={};if(p!=null)o.portrait=p;if(l!=null)o.landscape=l;
  return Object.keys(o).length?o:undefined;
}
function rocMigItem(it){
  if(!it||typeof it!=='object')return;
  if(it.mobile&&!it.portrait)it.portrait=it.mobile;
  if(!it.landscape){const d=it.desktop||it.ultrawide||it.tablet;if(d)it.landscape=d;}
  delete it.mobile;delete it.tablet;delete it.desktop;delete it.ultrawide;
}
function rocMigMedia(list){
  (list||[]).forEach(function(cc){
    if(!cc||!cc.media||cc.media==='all')return;
    const set={};
    String(cc.media).split(',').map(function(s){return s.trim();}).forEach(function(t){
      if(t==='portrait'||t==='mobile')set.portrait=1;
      else if(t==='landscape'||t==='desktop'||t==='tablet'||t==='ultrawide')set.landscape=1;
    });
    const out=Object.keys(set);
    cc.media=out.length>=2?'all':(out[0]||'all');
  });
}
function rocMigRoom(r){
  if(!r)return;
  ROC_ELEMENT_KEYS.forEach(function(k){(r[k]||[]).forEach(rocMigItem);});
  rocMigMedia(r.cards_above);rocMigMedia(r.cards_below);
  if(r.light_controls&&r.light_controls.height!=null){
    const hv=rocMigScalar(r.light_controls.height);
    if(hv===undefined)delete r.light_controls.height;else r.light_controls.height=hv;
  }
}
// Generate a layout block approximating the old stacked v3 look.
function rocGenLayout(cfg){
  const rooms=Array.isArray(cfg.rooms)&&cfg.rooms.length?cfg.rooms:[cfg];
  const has=function(k){
    const hv=function(x){return!!(x&&x[k]&&(!Array.isArray(x[k])||x[k].length));};
    return hv(cfg)||rooms.some(hv);
  };
  const wantNav=Array.isArray(cfg.rooms)&&cfg.rooms.length>1&&((cfg.nav&&cfg.nav.style)!=='none');
  const navSide=wantNav&&cfg.nav&&(cfg.nav.position==='left'||cfg.nav.position==='right');
  const wantAbove=has('cards_above'),wantBelow=has('cards_below'),wantLights=has('light_controls');
  // Any blind docking its control in the given profile → the layout needs a cover region
  const dockIn=function(profile){
    const blinds=(cfg.blinds||[]).concat.apply([],rooms.map(function(r){return(r&&r.blinds)||[];}));
    return blinds.some(function(b){
      if(!b||!b.control)return false;
      const ctl=b.control===true?{}:b.control;
      const pv=(ctl.placement&&typeof ctl.placement==='object')?ctl.placement[profile]:ctl.placement;
      const dv=(ctl.display&&typeof ctl.display==='object')?ctl.display[profile]:ctl.display;
      return pv==='dock'||dv==='dock';
    });
  };
  const mk=function(side,dock){
    const rows=[],place={};let r=1;
    const dockCol=dock&&!side; // landscape without a side nav → dock as a right column
    if(wantNav&&!side){rows.push(8);place.nav={row:r++};}
    if(wantAbove){rows.push(12);place.cards_above={row:r++};}
    if(wantLights){rows.push(7);place.lights={row:r++};}
    const imgRow=r++;rows.push(0);place.image={row:imgRow};
    if(wantBelow){rows.push(12);place.cards_below={row:r++};}
    if(dock&&!dockCol){rows.push(14);place.cover={row:r++};} // stacked (bottom) cover strip
    rows[imgRow-1]=Math.max(20,100-rows.reduce(function(a,b){return a+b;},0));
    if(side){
      place.nav={row:'1/'+(rows.length+1),col:cfg.nav.position==='left'?1:2};
      const oc=cfg.nav.position==='left'?2:1;
      ['cards_above','lights','image','cards_below','cover'].forEach(function(k){if(place[k])place[k].col=oc;});
      return{columns:cfg.nav.position==='left'?[15,85]:[85,15],rows:rows,place:place};
    }
    if(dockCol){
      place.cover={row:'1/'+(rows.length+1),col:2};
      return{columns:[88,12],rows:rows,place:place};
    }
    return{columns:[100],rows:rows,place:place};
  };
  return{height:'viewport',portrait:mk(false,dockIn('portrait')),landscape:mk(navSide,dockIn('landscape'))};
}
function rocMigrateLayout(cfg){
  if(!cfg||typeof cfg!=='object'||cfg.layout)return cfg;
  const c=rocClone(cfg);
  ['aspect_ratio','border_radius'].forEach(function(k){
    const v=rocMigScalar(c[k]);
    if(v===undefined)delete c[k];else if(v!=null)c[k]=v;
  });
  c.layout=rocGenLayout(c); // generate BEFORE nav.position is normalised
  delete c.max_height;delete c.breakpoints;delete c.mobile_breakpoint;
  if(c.nav){delete c.nav.auto_breakpoint;if(c.nav.position==='auto')c.nav.position='top';}
  rocMigRoom(c);
  (c.rooms||[]).forEach(rocMigRoom);
  try{console.info('[room-overlay-card] v3 config auto-migrated to the v4 layout engine (in memory only). Open the card editor to review & save — see LAYOUT.md.');}catch(_){}
  return c;
}
// ---- Weather window (v8.1.0) --------------------------------------------------------------
// The sky seen through a room's window: `custom:room-weather-window`, a small card of its own that
// goes into `elements:` like any embedded card (its position, `visible`, `nav_mini` and the pool all
// apply), or straight onto a dashboard.
//
// It costs nothing while it runs. Every texture (cloud strips, rain, snow, stars, bolts) is painted
// on a canvas ONCE, when the weather or the light changes, and from then on only transform and
// opacity are animated — the browser's compositor does that without the main thread. A weather card
// that redraws a canvas on every frame keeps a phone's main thread busy for as long as it is shown.
// Do not add a requestAnimationFrame loop, a CSS filter or a blend mode here.
//
// Painting is cut into one task per texture and the textures are shared by all windows on the page
// (the room, its thumbnail and its overview tile show the same sky), newest ROC_WX_TEX kept.
const ROC_WX_TAG='room-weather-window';
const ROC_WX_TEX=48;
const rocWx=(function(){
  const lerp=function(a,b,t){return a+(b-a)*t;},clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
  const sm=function(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  const hex=function(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16);});};
  const mix=function(a,b,t){return a.map(function(v,i){return lerp(v,b[i],t);});};
  const css=function(c,a){return'rgba('+c.map(Math.round).join(',')+','+(a==null?1:a)+')';};
  // sun elevation → sky top, sky bottom, lit side of a cloud, its shaded side
  const SKY=[[-18,'#04070f','#0a1220','#2b3342','#0d1119'],[-8,'#0a1532','#1c2b4d','#3b4560','#151b2a'],[-4,'#1d3160','#6d5566','#80708a','#2c3148'],
    [0,'#33508c','#e08d55','#ffbf8c','#6b5670'],[5,'#4a7cba','#f3cb98','#ffe6c8','#8f8598'],[12,'#4186cf','#b4d6ee','#ffffff','#93a7bf'],[40,'#2d78cd','#9ccbf1','#ffffff','#9db2ca']]
    .map(function(k){return[k[0]].concat(k.slice(1).map(hex));});
  function sky(e){
    if(e<=SKY[0][0])return SKY[0].slice(1);
    for(let i=1;i<SKY.length;i++)if(e<=SKY[i][0]){const t=(e-SKY[i-1][0])/(SKY[i][0]-SKY[i-1][0]);return[1,2,3,4].map(function(j){return mix(SKY[i-1][j],SKY[i][j],t);});}
    return SKY[SKY.length-1].slice(1);
  }
  const day=function(e){return sm(-7,10,e);};
  // Home Assistant's weather conditions → what is drawn. c: cloud cover when the entity reports none,
  // rain / snow / hail / fog: 0–1, bolt: lightning, wind: times the reported wind, dark: heavy cloud
  const WX={'sunny':{c:.05},'clear-night':{c:.05},'partlycloudy':{c:.45},'cloudy':{c:.92},'fog':{c:.8,fog:1},'rainy':{c:.95,rain:.55},
    'pouring':{c:1,rain:1.5,mist:1,dark:.6},'snowy':{c:.92,snow:.7},'snowy-rainy':{c:.95,snow:.35,rain:.35},'hail':{c:1,rain:.3,hail:1,dark:.6},
    'lightning':{c:.9,bolt:1,dark:1},'lightning-rainy':{c:1,rain:.7,bolt:1,dark:1,wind:2.2,gust:1},'windy':{c:.3,wind:1.8},'windy-variant':{c:.6,wind:1.8},'exceptional':{c:.5}};
  function rng(s){return function(){s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};} // mulberry32
  function canvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;}

  // tileable fractal noise → a strip of cloud lit from above
  function clouds(w,h,seed,cover,lit,shade,sc){
    return canvas(w,h,function(x){
      const im=x.createImageData(w,h),d=im.data,F=new Float32Array(w*h),r=rng(seed);
      let px=sc,py=Math.max(2,Math.round(sc*h/w*1.7)),amp=.5;
      for(let o=0;o<5;o++){
        const a=new Float32Array(px*py);for(let i=0;i<a.length;i++)a[i]=r();
        for(let j=0;j<h;j++){
          const v=j/h*py,j0=v|0,fv=v-j0,sv=fv*fv*(3-2*fv),r0=(j0%py)*px,r1=((j0+1)%py)*px;
          for(let i=0;i<w;i++){
            const u=i/w*px,i0=u|0,fu=u-i0,su=fu*fu*(3-2*fu),i1=(i0+1)%px,p=a[r0+i0],q=a[r0+i1],s=a[r1+i0],t=a[r1+i1];
            F[j*w+i]+=amp*((p+(q-p)*su)*(1-sv)+(s+(t-s)*su)*sv);
          }
        }
        amp*=.5;px*=2;py*=2;
      }
      const th=lerp(.72,.22,cover),so=lerp(.12,.3,cover),up0=Math.round(h/16),dx=Math.round(w/60);
      for(let j=0;j<h;j++){
        const edge=cover>.8?1:sm(0,.18,j/h)*(1-sm(.72,1,j/h));
        for(let i=0;i<w;i++){
          const n=F[j*w+i],a=sm(th,th+so,n)*edge,up=F[Math.max(0,j-up0)*w+((i+dx)%w)];
          const l=clamp(.62+(n-up)*3.2-(n-th)*.55,0,1),k=(j*w+i)*4;
          for(let q=0;q<3;q++)d[k+q]=lerp(shade[q],lit[q],l);
          d[k+3]=a*255;
        }
      }
      x.putImageData(im,0,0);
    });
  }
  // a forked bolt from the top edge down; the glow is part of the picture
  function bolt(w,h,seed){
    return canvas(w,h,function(x){
      const r=rng(seed),segs=[];
      const walk=function(px,py,end,wd,dir){
        let n=0;
        while(py<end&&n++<40){
          const ny=py+h*(.03+r()*.05),nx=clamp(px+(r()-.5+dir)*w*.17,w*.06,w*.94);
          segs.push([px,py,nx,ny,wd]);
          if(wd>h/100&&r()<.34)walk(nx,ny,Math.min(h*.9,ny+h*(.1+r()*.24)),wd*.45,(r()<.5?-1:1)*.45); // only the main channel forks
          px=nx;py=ny;
        }
      };
      walk(w*(.35+r()*.3),0,h*.97,h/90,(r()-.5)*.3);
      x.lineCap='round';x.lineJoin='round';
      [[7,'rgba(140,160,255,.16)'],[3.2,'rgba(190,205,255,.4)'],[1,'#fff']].forEach(function(p){
        x.strokeStyle=p[1];
        segs.forEach(function(s){x.lineWidth=Math.max(.7,s[4]*p[0]);x.beginPath();x.moveTo(s[0],s[1]);x.lineTo(s[2],s[3]);x.stroke();});
      });
    });
  }
  // drops, flakes or pellets on a tile that repeats in both directions
  function drops(tw,th,sc,n,seed,each){
    return canvas(Math.round(tw*sc),Math.round(th*sc),function(x){
      x.scale(sc,sc);x.lineCap='round';const r=rng(seed);
      for(let i=0;i<n;i++){
        // spread evenly with some chance in it: a few drops placed by chance alone clump into rows
        const a=((i*.618+r()*.25)%1)*tw,b=(i+r()*.9)/n*th,draw=each(x,r);
        [-tw,0,tw].forEach(function(ox){[-th,0,th].forEach(function(oy){draw(a+ox,b+oy);});});
      }
    });
  }

  // ---- shared textures: key → 'url(…)', painted one per task ------------------------------------
  const tex=new Map(),jobs=new Map(),waiting=new Set();let running=false;
  function put(k,fn){let u='none';try{u='url('+fn().toDataURL('image/png')+')';}catch(_){}tex.set(k,u);}
  function pump(){
    const j=jobs.entries().next();
    if(j.done){running=false;const w=Array.from(waiting);waiting.clear();w.forEach(function(f){f();});while(!jobs.size&&tex.size>ROC_WX_TEX)tex.delete(tex.keys().next().value);return;}
    jobs.delete(j.value[0]);if(!tex.has(j.value[0]))put(j.value[0],j.value[1]);
    setTimeout(pump,0);
  }

  // The weather in one plain object: what Home Assistant says, made ready for drawing
  function read(states,id){
    const st=(states&&states[id])||null,a=(st&&st.attributes)||{},sun=states&&states['sun.sun'];
    const state=st&&WX[st.state]?st.state:'partlycloudy';
    let elev=sun&&sun.attributes?parseFloat(sun.attributes.elevation):NaN;
    if(isNaN(elev))elev=sun?(sun.state==='above_horizon'?25:-20):(state==='clear-night'?-20:25);
    const cc=parseFloat(a.cloud_coverage),K={'m/s':3.6,'mph':1.609,'kn':1.852,'ft/s':1.097}[a.wind_speed_unit]||1,ws=parseFloat(a.wind_speed);
    return{state:state,elev:elev,cover:isNaN(cc)?null:clamp(cc/100,0,1),wind:isNaN(ws)?8:clamp(ws*K,0,120)};
  }
  function coverOf(o){const w=WX[o.state]||WX.partlycloudy,c=o.cover!=null?o.cover:w.c;return w.c>.8?Math.max(c,.8):c;}
  // how much daylight the weather lets in, 0–1
  function light(o){const w=WX[o.state]||WX.partlycloudy;return day(o.elev)*(1-.45*sm(.5,1,coverOf(o)))*(1-.2*(w.dark||0));}

  // ---- one window -----------------------------------------------------------------------------------
  class Win{
    constructor(host){this.h=host;this.key='';this.cur=null;this.off=false;}
    // An endless animation on an element that is hidden or out of the document is still served by the
    // main thread on every frame: a window nobody sees has to stop its own.
    rest(off){
      if(off===this.off)return;this.off=off;
      if(this.cur)this.cur._an.forEach(function(a){try{if(off)a.pause();else a.play();}catch(_){}});
    }
    // o: read()'s object; still: no motion (reduced motion, a thumbnail too small to see it)
    set(o,still){
      const W=this.h.clientWidth,H=this.h.clientHeight;if(!W||!H)return;
      // the sun moves all day: a new sky for every degree near the horizon, every four when it is high
      const e=o.elev>12?Math.round(o.elev/4)*4:(o.elev<-9?-18:Math.round(o.elev));
      const v={state:o.state,elev:e,cover:Math.round(coverOf(o)*10)/10,wind:Math.round(o.wind/8)*8};
      const key=[v.state,v.elev,v.cover,v.wind,W,H,still?1:0].join();
      if(key===this.key)return;
      this.key=key;
      const self=this,paint=function(){
        if(self.key!==key)return; // superseded while its textures were painted
        const need=[],T=function(k,fn){const u=tex.get(k);if(u===undefined)need.push([k,fn]);else{tex.delete(k);tex.set(k,u);}return u;};
        self._build(v,W,H,still,T,false);
        if(need.length&&!self._try){
          self._try=true;need.forEach(function(n){jobs.set(n[0],n[1]);});waiting.add(paint);
          // the first sky is there at once, the clouds come over it a moment later (a room that is
          // sliding in keeps its frames); later changes wait behind the old picture
          if(!self.cur)self.h.style.background=self._bg;
          if(!running){running=true;setTimeout(pump,self.cur?0:60);}
          return;
        }
        self._try=false;self._show(self._build(v,W,H,still,T,true));
      };
      this._try=false;paint();
    }
    _show(L){
      const old=this.cur,first=!old;this.cur=L;
      this.h.appendChild(L);
      if(L.animate)L.animate([{opacity:0},{opacity:1}],{duration:first?500:1200,easing:'ease'});
      if(old)setTimeout(function(){old._an.forEach(function(a){try{a.cancel();}catch(_){}});old.remove();},1250);
      if(this.off){this.off=false;this.rest(true);}
    }
    // go: false = only ask for the textures, true = the real layers with their motion
    _build(v,W,H,still,T,go){
      const w=WX[v.state],e=v.elev,D=day(e),cover=v.cover,gray=sm(.55,1,cover),dark=w.dark||0,wind=clamp((v.wind||8)*(w.wind||1),2,80);
      const sc=Math.min(2,window.devicePixelRatio||1);
      const L=document.createElement('div');L.style.cssText='position:absolute;inset:0;overflow:hidden;';L._an=[];
      const add=function(s,p){const d=document.createElement('div');d.style.cssText='position:absolute;pointer-events:none;'+s;(p||L).appendChild(d);return d;};
      const run=function(el,kf,ms,opt){if(go&&!still&&el.animate)L._an.push(el.animate(kf,Object.assign({duration:ms,iterations:Infinity,easing:'linear'},opt)));};
      const wc=still?'':'will-change:transform;';
      // ---- light: the sky's colours, greyed by the clouds; a storm turns them blue and dark
      let P=sky(e),top=P[0],bot=P[1],lit=P[2],shade=P[3];
      top=mix(top,mix(hex('#10141b'),hex('#8793a0'),D),gray*.9);bot=mix(bot,mix(hex('#1b212a'),hex('#b9c3cb'),D),gray*.85);
      lit=mix(lit,mix(hex('#333b47'),hex('#c6ced5'),D),gray*.85);shade=mix(shade,mix(hex('#12161d'),hex('#717d89'),D),gray*.8);
      if(dark){
        const st=!!w.bolt,k=.75*dark;
        top=mix(top,mix(hex('#0a0d16'),hex(st?'#39435a':'#5b6672'),D),k);bot=mix(bot,mix(hex('#141a28'),hex(st?'#7c879b':'#8a949e'),D),k);
        lit=mix(lit,mix(hex('#262d3d'),hex(st?'#8d98ad':'#9aa4ae'),D),k);shade=mix(shade,mix(hex('#0b0e16'),hex(st?'#343d52':'#59636e'),D),k);
      }
      const q=function(c){return c.map(function(x){return Math.round(x/4)*4;});};lit=q(lit);shade=q(shade);
      this._bg='linear-gradient('+css(top)+','+css(bot)+')';
      add('inset:0;background:'+this._bg);
      // ---- stars, moon, sun
      if(D<.35){
        const a=(1-D/.35)*(1-gray*.95);
        if(a>.03)for(let k=0;k<2;k++){
          const u=T('stars'+k,function(){return canvas(256,256,function(x){const r=rng(11+k*31);for(let i=0;i<34;i++){x.fillStyle='rgba(255,255,255,'+(.3+r()*.7)+')';x.beginPath();x.arc(r()*256,r()*200,.5+r()*1.1,0,7);x.fill();}});});
          run(add('inset:0;opacity:'+a.toFixed(2)+';background:'+u+';background-size:'+Math.max(120,W)+'px'),[{opacity:a},{opacity:a*.45},{opacity:a}],k?5200:3700,{easing:'ease-in-out'});
        }
        if(cover<.8){const m=Math.min(W,H)*.15;add('left:66%;top:16%;width:'+m+'px;height:'+m+'px;border-radius:50%;background:radial-gradient(circle at 38% 36%,#fdfbf0,#d9dbe0 70%);box-shadow:0 0 '+m*.9+'px '+m*.25+'px rgba(200,215,255,.28);opacity:'+(1-D/.35).toFixed(2));}
      }
      if(e>-6){
        const y=clamp(88-e*2.1,14,96),R=Math.max(W,H)*1.5,low=1-sm(3,16,e);
        add('left:62%;top:'+y+'%;width:'+R+'px;height:'+R+'px;margin:-'+R/2+'px 0 0 -'+R/2+'px;border-radius:50%;opacity:'+((1-gray*.88)*(1-dark*.9)*sm(-6,1,e)).toFixed(2)
          +';background:radial-gradient(circle,'+css(mix([255,252,240],[255,190,120],low))+' 0,'+css(mix([255,248,225],[255,170,95],low),.85)+' 3.2%,'+css(mix([255,240,200],[255,150,80],low),.34)+' 9%,transparent 55%)');
      }
      // ---- clouds: a strip two tiles wide slides by exactly one tile
      const strip=function(seed,cv,scN,tp,hp,speed,op){
        const tw=Math.max(W*1.6,H*2.2),c=Math.round(cv*20)/20;
        const u=T(['c',seed,c,lit,shade].join('|'),function(){return clouds(384,160,seed,c,lit,shade,scN);});
        const d=add('left:0;top:'+tp+'%;height:'+hp+'%;width:'+tw*2+'px;opacity:'+op+';'+wc+'background:'+u+' 0 0/'+tw+'px 100% repeat-x');
        run(d,[{transform:'translate3d(-'+tw+'px,0,0)'},{transform:'translate3d(0,0,0)'}],tw/(speed*(.35+wind/22))*1000);
      };
      if(cover>.8)strip(5,1,4,-8,120,1.6,1);
      // ---- lightning: behind the nearer clouds. Every strike has its own place on one shared
      // timeline, so two never meet: at most two flashes in a second, seconds of dark between them
      if(w.bolt){
        const TL=17000,strike=function(at,peak,again){return[{opacity:0,offset:0},{opacity:0,offset:at},{opacity:peak,offset:at+.003},{opacity:peak*.12,offset:at+.011},{opacity:peak*again,offset:at+.019},{opacity:0,offset:at+.045},{opacity:0,offset:1}];};
        [[.05,46,'b1',101],[.31,16,'b2',211],[.53,null],[.74,63,'b3',307]].forEach(function(s,i){
          const x=s[1]==null?30:s[1]+14,peak=s[1]==null?.6:.85;
          const g=add('inset:0;opacity:0;background:radial-gradient(ellipse at '+x+'% 12%,rgba(235,240,255,.95),rgba(170,185,245,.5) 38%,rgba(120,135,210,.12) 80%)');
          run(g,strike(s[0],peak,.7),TL);
          if(s[1]!=null){
            const bh=H*.95,bw=bh*.42,u=T(s[2],function(){return bolt(200,476,s[3]);});
            const b=add('top:0;left:calc('+x+'% - '+bw/2+'px);width:'+bw+'px;height:'+bh+'px;opacity:'+(still&&i===0?.8:0)+';background:'+u+' 0 0/100% 100% no-repeat');
            run(b,strike(s[0],1,.85),TL);
          }
        });
      }
      if(cover>.02){
        const st=!!w.bolt; // a storm's front clouds leave gaps for the bolts
        strip(23,st?.62:Math.min(.97,cover*.9+.04),5,-6,st?70:(cover>.8?116:(cover>.6?100:72)),3,.9);
        strip(77,st?.5:Math.min(.9,cover*.8),8,st?-4:8,cover>.6?(st?56:92):60,5.5,.75);
      }
      if(w.fog)for(let k=0;k<2;k++){
        const f=add('left:-60%;width:220%;top:'+(k?30:0)+'%;height:'+(k?75:100)+'%;'+wc+'background:radial-gradient(ellipse at 35% 60%,'+css(mix([70,78,90],[225,230,234],D),.8)+',transparent 65%),radial-gradient(ellipse at 75% 45%,'+css(mix([60,68,80],[214,220,226],D),.75)+',transparent 60%)');
        run(f,[{transform:'translate3d(-12%,0,0)'},{transform:'translate3d(12%,0,0)'},{transform:'translate3d(-12%,0,0)'}],k?47000:33000,{easing:'ease-in-out'});
      }
      // ---- what falls: a tile that moves by its own height
      const fall=function(u,tw,th,ms,dx,p){
        const d=add('left:-30%;width:160%;top:-'+th+'px;height:'+(H+th*2)+'px;'+wc+'background:'+u+' 0 0/'+tw+'px '+th+'px',p);
        run(d,[{transform:'translate3d(0,0,0)'},{transform:'translate3d('+dx+'px,'+th+'px,0)'}],ms);return d;
      };
      if(w.rain){
        const col=q(mix([120,135,155],[225,235,245],D)),hard=Math.max(0,w.rain-1);
        for(let k=0;k<3;k++){
          // the drops fall along the slant of their own streaks: a tile leans by whole tiles only
          const th=96+k*36,want=wind/60*.5,tw=want>.12?Math.round(want*th*10)/10/Math.max(1,Math.round(want*th/(72+k*30))):72+k*30,lean=want>.12?Math.max(1,Math.round(want*th/(72+k*30))):0;
          const sl=lean*tw/th,n=Math.round((9+k*3)*(.5+w.rain)*tw/(72+k*30));
          const u=T(['r',k,Math.round(tw),n,w.rain,sc,col].join('|'),function(){return drops(tw,th,sc,Math.max(2,n),31+k*7,function(x,r){
            const l=(7+k*5)*(.7+r()*.6)*(1+hard*.9),al=(.16+k*.1)*(.6+r()*.5)*(1+hard*.5),lw=.55+k*.25+hard*.3;
            return function(a,b){x.strokeStyle=css(col,al);x.lineWidth=lw;x.beginPath();x.moveTo(a,b);x.lineTo(a+sl*l,b+l);x.stroke();};
          });});
          const g=w.gust?add('inset:0'):null; // a storm's rain comes in gusts
          fall(u,tw,th,(620-k*130)/(.7+w.rain*.4),lean*tw,g);
          if(g)run(g,[{opacity:.45},{opacity:1},{opacity:.6},{opacity:1},{opacity:.45}],5300+k*1700,{easing:'ease-in-out'});
        }
      }
      if(w.mist){ // a downpour hides the ground in spray
        const f=add('left:-40%;width:180%;top:52%;height:60%;'+wc+'background:radial-gradient(ellipse at 30% 80%,'+css(mix([70,80,95],[215,222,228],D),.75)+',transparent 62%),radial-gradient(ellipse at 74% 90%,'+css(mix([64,74,88],[208,216,223],D),.8)+',transparent 60%)');
        run(f,[{transform:'translate3d(-8%,0,0)'},{transform:'translate3d(8%,0,0)'},{transform:'translate3d(-8%,0,0)'}],9000,{easing:'ease-in-out'});
      }
      const pellet=function(kind,amount,size,ms,sway){
        const col=mix([150,160,180],[255,255,255],D);
        for(let k=0;k<3;k++){
          const th=110+k*40,tw=90+k*30,n=Math.round((9+k*2)*(.5+amount));
          const u=T([kind,k,n,sc,q(col)].join('|'),function(){return drops(tw,th,sc,n,51+k*5,function(x,r){const z=(.6+k*.45)*size*(.7+r()*.6),f=css(col,.45+k*.2);return function(a,b){x.fillStyle=f;x.beginPath();x.arc(a,b,z,0,7);x.fill();};});});
          const s=sway?add('inset:0'):null;fall(u,tw,th,ms-k*ms*.23,0,s);
          if(s)run(s,[{transform:'translate3d(-3px,0,0)'},{transform:'translate3d(4px,0,0)'},{transform:'translate3d(-3px,0,0)'}],5200+k*900,{easing:'ease-in-out'});
        }
      };
      if(w.snow)pellet('s',w.snow,1,9500,true);
      if(w.hail)pellet('h',.8,.95,760,false);
      return L;
    }
  }
  return{Win:Win,read:read,light:light,conditions:Object.keys(WX),_tex:tex};
})();

// ---- daylight in the room (v8.1.0) ------------------------------------------------------------------
// A `filter_conditions` entry with `daylight: weather.x` blends its `night` and `day` filters by the
// light outside: the sun's height, less what the clouds take, less what a closed `cover` keeps out.
function rocDaylight(fc,states){
  const l=rocWx.light(rocWx.read(states,fc.daylight));
  if(!fc.cover)return l;
  const c=states&&states[fc.cover];if(!c)return l;
  let p=parseFloat(c.attributes&&c.attributes.current_position);
  if(isNaN(p))p=c.state==='closed'?0:100;
  return l*(.06+.94*Math.max(0,Math.min(100,p))/100);
}
// the filter an entry of filter_conditions stands for right now
function rocFcFilter(fc,states){
  if(!fc)return'none';
  if(!fc.daylight)return fc.filter;
  const day=fc.day!==undefined?fc.day:(fc.filter!==undefined?fc.filter:'none');
  return lerpFilterGradient([{value:0,filter:fc.night||'brightness(0.5)'},{value:100,filter:day}],Math.round(rocDaylight(fc,states)*50)*2,true);
}

// ---- the card ---------------------------------------------------------------------------------------
class RoomWeatherWindow extends HTMLElement{
  static getStubConfig(hass){
    const id=Object.keys((hass&&hass.states)||{}).filter(function(e){return e.indexOf('weather.')===0;}).sort()[0];
    return{entity:id||''};
  }
  static getConfigForm(){return{schema:[{name:'entity',selector:{entity:{domain:'weather'}}}]};}
  setConfig(c){
    if(!c||typeof c!=='object')throw new Error('room-weather-window: configuration is missing');
    if(c.entity!==undefined&&c.entity!==''&&(typeof c.entity!=='string'||c.entity.indexOf('weather.')!==0))throw new Error('room-weather-window: `entity` must be a weather entity (weather.…)');
    this._cfg=c;this._sync(true);
  }
  set hass(h){this._hass=h;this._sync();} // called on every state change in the house: see the early way out in _sync
  get hass(){return this._hass;}
  getCardSize(){return 3;}
  getGridOptions(){return{columns:6,min_columns:2};}
  connectedCallback(){
    if(!this._win){
      const sr=this.attachShadow({mode:'open'});
      sr.innerHTML='<style>:host{display:block;position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:var(--roc-window-radius,var(--ha-card-border-radius,12px));}.w{position:absolute;inset:0;overflow:hidden;contain:strict;}</style><div class="w" aria-hidden="true"></div>';
      this._win=new rocWx.Win(sr.querySelector('.w'));
    }
    if(!this._ro&&typeof ResizeObserver!=='undefined'){
      const self=this;let t=0;
      this._ro=new ResizeObserver(function(){self._win.rest(!self.offsetWidth);if(!self._win.key){self._sync(true);return;}clearTimeout(t);t=setTimeout(function(){self._sync(true);},250);});
      this._ro.observe(this);
    }
    this._win.rest(!this.offsetWidth);
    this._sync(true);
  }
  disconnectedCallback(){if(this._win)this._win.rest(true);if(this._ro){this._ro.disconnect();this._ro=null;}}
  _sync(force){
    if(!this._win||!this._cfg||!this._hass||!this.isConnected)return;
    const s=this._hass.states||{},id=this._cfg.entity||RoomWeatherWindow.getStubConfig(this._hass).entity;
    const o=rocWx.read(s,id),k=o.state+','+Math.round(o.elev*2)+','+o.cover+','+Math.round(o.wind);
    if(!force&&k===this._seen)return; // nothing the sky shows has changed: no layout read
    this._seen=k;
    // a window a few pixels wide (a room thumbnail) shows the sky, but motion there only costs layers
    const r=this.getBoundingClientRect();
    this._win.set(o,rocReducedMotion()||(r.width>0&&r.width<40));
  }
}
if(!customElements.get(ROC_WX_TAG))customElements.define(ROC_WX_TAG,RoomWeatherWindow);
window.customCards.push({type:ROC_WX_TAG,name:'Room Weather Window',description:'The sky outside a window: sun, clouds, fog, rain, snow and lightning from a weather entity',preview:true,documentationURL:'https://github.com/Michailjovic/Room-Card'});
const rocIsWx=function(el){return!!(el&&el.card&&el.card.type==='custom:'+ROC_WX_TAG);};
// ----- Multi-room helpers -----------------------------------------------------
// Keys that live per-room; top-level values act as shared defaults for all rooms
const ROOM_KEYS=['base_image','base_camera','camera_refresh','base_image_conditions','weather_overlay','filter_conditions','brightness_model','overlays','zones','badges','elements','icons','labels','gauges','vacuum_widgets','glows','blinds','groups','tap_action','cards_above','cards_below','light_controls'];
// Vacuum status widget -- cross-room/global informational badge (NOT a
// controller; tap only navigates elsewhere). Classifies each configured
// vacuum's status-sensor string (device_class: enum) into
// rest/error/dry/wet/both/active, then aggregates across all configured
// vacuums into one compact icon. Values verified against the user's real
// `sensor.*_status` entities 2026-08-30 -- see project notes/CHANGELOG.
// An unrecognised future status string deliberately falls through to
// 'active', not 'rest': a false "something's happening" is a safer failure
// mode than silently hiding real activity behind "all clear".
const ROC_VAC_REST=new Set(['unknown','idle','charger_disconnected','charging','charging_complete','device_offline','locked','shutting_down','unavailable']);
const ROC_VAC_ERROR=new Set(['error','charging_problem']);
const ROC_VAC_DRY=new Set(['cleaning','segment_cleaning','zoned_cleaning','spot_cleaning']);
const ROC_VAC_WET=new Set(['segment_mopping','zoned_mopping','robot_status_mopping']);
const ROC_VAC_BOTH=new Set(['clean_mop_cleaning','clean_mop_mopping','segment_clean_mop_cleaning','segment_clean_mop_mopping','zoned_clean_mop_cleaning','zoned_clean_mop_mopping']);
function rocVacCat(stateStr){
  const v=String(stateStr==null?'':stateStr).trim().toLowerCase();
  if(!v||ROC_VAC_REST.has(v))return'rest';
  if(ROC_VAC_ERROR.has(v))return'error';
  if(ROC_VAC_BOTH.has(v))return'both';
  if(ROC_VAC_DRY.has(v))return'dry';
  if(ROC_VAC_WET.has(v))return'wet';
  return'active';
}
function rocVacAggregate(cats){
  let hasError=false,hasBoth=false,hasDry=false,hasWet=false,hasActive=false,count=0;
  for(const cat of cats){
    if(cat==='rest')continue;
    count++;
    if(cat==='error')hasError=true;
    else if(cat==='both')hasBoth=true;
    else if(cat==='dry')hasDry=true;
    else if(cat==='wet')hasWet=true;
    else hasActive=true;
  }
  let overall='rest';
  if(hasError)overall='error';
  else if(hasBoth||(hasDry&&hasWet))overall='both';
  else if(hasDry)overall='dry';
  else if(hasWet)overall='wet';
  else if(hasActive)overall='active';
  return{overall,count};
}

function roomMerge(c,idx){
  if(!Array.isArray(c.rooms)||!c.rooms.length)return c;
  const i=Math.max(0,Math.min(idx||0,c.rooms.length-1));
  const base=Object.assign({},c);
  delete base.rooms;delete base.nav;
  return Object.assign(base,c.rooms[i]);
}
// decodeURIComponent that never throws: a malformed %-escape anywhere in the URL hash (another
// card's, a hand-typed link) used to end the whole render in "URI malformed" (7.0.2)
function rocDec(v){try{return decodeURIComponent(v);}catch(_){return String(v);}}
function rocAsArr(v){return Array.isArray(v)?v:(v==null||v===''?[]:[v]);}
function roomMatch(c,state){
  if(!Array.isArray(c.rooms)||state===null||state===undefined)return -1;
  const sv=String(state).trim().toLowerCase();
  if(sv==='')return -1;
  for(let i=0;i<c.rooms.length;i++){
    const r=c.rooms[i];
    if(String(r.id||'').toLowerCase()===sv||String(r.name||'').toLowerCase()===sv)return i;
    if(rocAsArr(r.area_match).some(function(a){return String(a).toLowerCase()===sv;}))return i; // one name or a list (7.0.2: a plain string was ignored)
  }
  return -1;
}
// Identity key used to pair card ↔ editor ↔ dashboard save
function cfgKey(c){
  if(!c)return'';
  if(c.card_id)return'id:'+c.card_id;
  const r=Array.isArray(c.rooms)&&c.rooms.length?c.rooms[0]:c;
  return'img:'+(r.base_image||'')+'|'+(r.base_camera||'');
}
// Last room the card was showing, keyed by cfgKey — the editor reads this to
// open on the viewed room. In-memory (survives HA's edit toggle, which is an SPA
// nav that DROPS the URL hash); more reliable than url_sync for this purpose.
const ROC_ROOM_MEM=new Map();
// Room-switch ghost (v6.43.0): a copy of the old room's content for the 0.3 s slide / fade.
// Custom elements (embedded HA cards, nav minis…) become plain boxes with the same class and
// inline style — a deep cloneNode constructs every one of them again just to slide out, which
// blocked the switch for a noticeable moment on rich rooms. ha-icon stays (cheap, and visible).
function rocGhostClone(node){
  if(node.nodeType!==1)return node.cloneNode(false);
  const tag=node.tagName;
  if(tag.indexOf('-')>0&&tag!=='HA-ICON'){
    const d=document.createElement('div');
    if(node.className&&typeof node.className==='string')d.className=node.className;
    const st=node.getAttribute('style');if(st)d.setAttribute('style',st);
    return d;
  }
  const c=node.cloneNode(false);
  for(let ch=node.firstChild;ch;ch=ch.nextSibling)c.appendChild(rocGhostClone(ch));
  return c;
}
// ----- Cockpit sections: collection engine (v6.8.0) -------------------------
// Sections are user-defined buckets (COCKPIT_PLAN.md D1) filled by tagging
// existing zones/icons/elements/blinds with `section: <id>` (D2) — single
// source of truth, no parallel registry. Walks every room in room-then-
// element order and groups matches by section id, preserving the order
// `sections:` itself was declared in. Pure function of the config; the card
// caches the result per config object (see RoomOverlayCard#_getSections) so
// it never runs on a state tick, only when _render() is asked to rebuild.
const ROC_SECTION_TAG_KINDS=['zones','icons','elements','blinds'];
function rocCollectSections(cAll){
  const defs=Array.isArray(cAll&&cAll.sections)?cAll.sections:[];
  if(!defs.length)return[];
  const rooms=Array.isArray(cAll.rooms)&&cAll.rooms.length?cAll.rooms:[cAll];
  const bySec={};
  defs.forEach(function(d){if(d&&d.id&&!bySec[d.id])bySec[d.id]=[];});
  // Section-declared tiles (v6.11.0, D-ext): pure dashboard content with no
  // natural room hotspot (a TV summary, a projector-screen remote) shouldn't
  // need a throwaway room icon just to carry `section:`+`tile:` -- a section
  // can now own tiles directly via `tiles:`, same shape as a tagged element's
  // own `tile:` block. Declared first (most deliberate authoring), then
  // room-tagged collected elements, same as any other section.
  defs.forEach(function(d){
    if(d&&d.id&&Array.isArray(d.tiles)){
      d.tiles.forEach(function(t,ti){
        bySec[d.id].push({kind:'declared',item:{id:(t&&t.id)||(d.id+'_tile_'+ti),tile:t},room:null});
      });
    }
  });
  rooms.forEach(function(room){
    ROC_SECTION_TAG_KINDS.forEach(function(kind){
      (room[kind]||[]).forEach(function(item){
        if(item&&item.section&&bySec[item.section])
          bySec[item.section].push({kind:kind,item:item,room:room});
      });
    });
  });
  return defs.filter(function(d){return d&&d.id;}).map(function(d){return{def:d,tiles:bySec[d.id]||[]};});
}
// A tile's effective display fields, defaulted from the element it is
// attached to when no `tile:` block (or an incomplete one) is given (§3.2:
// "tile: is optional. Without it, the element is collected with sensible
// defaults derived from its own id, icon and entity.").
function rocTileDef(entry){
  const it=entry.item,t=(it&&it.tile)||{};
  const out=Object.assign({},t);
  if(out.name===undefined)out.name=it.id||'';
  if(out.entity===undefined)out.entity=it.entity;
  if(out.icon===undefined)out.icon=it.icon||'mdi:help-box';
  return out;
}

// Is a cockpit tile "running"? `active_state` may be one state or (v6.16.0)
// a list of them. A tile without active_state is never counted as active.
function rocTileActive(td,st){
  if(!st||td.active_state===undefined||td.active_state===null)return false;
  const a=td.active_state;
  return Array.isArray(a)?a.map(String).includes(st.state):st.state===String(a);
}
// Section activity for its launcher icon (v6.16.0): how many tiles are
// active, and the progress (0-100) of the first active tile that has a
// progress sensor — drawn as a ring around the launcher chip.
function rocSectionActivity(tiles,states){
  let count=0,progress=null;
  for(const entry of(tiles||[])){
    const td=rocTileDef(entry);
    const st=td.entity?states[td.entity]:undefined;
    if(!rocTileActive(td,st))continue;
    count++;
    if(progress===null&&td.progress){
      const pv=rocNumVal(states[td.progress]?.state);
      if(!isNaN(pv))progress=Math.max(0,Math.min(100,pv));
    }
  }
  return{count,progress};
}

// The section an icon launches (tap_action: open-section), unless the icon
// opts out with `section_status: false` (v6.16.0).
function rocIcoSection(ico,cfg){
  if(!ico||ico.section_status===false)return null;
  let a=ico.tap_action;if(a&&a.action==='shared')a=rocSharedAct(cfg,a.id); // 8.5.0
  return a&&a.action==='open-section'&&a.section?String(a.section):null;
}

// ----- Overview page (v6.30.0, OVERVIEW_PLAN.md) ------------------------------
// One room in `rooms:` can be an overview page: every other room as a tile
// (its live mini or composite thumbnail, name, info chips and state chips),
// plus optional header / left / right regions of embedded cards and pills and
// a dock of section launchers. Nothing here runs for a config without an
// `overview:` room (OVERVIEW_PLAN.md 1a.1). Pure helpers first; the card wires
// them in _render()/_update()/_switchRoom().
function rocOvCfg(cAll,idx){
  const r=cAll&&Array.isArray(cAll.rooms)?cAll.rooms[idx]:null;
  if(!r||!r.overview)return null;
  return typeof r.overview==='object'?r.overview:{};
}
function rocOvAny(cAll){
  return!!(cAll&&Array.isArray(cAll.rooms)&&cAll.rooms.some(function(r){return r&&r.overview;}));
}
// {portrait, landscape} or a plain value; a profile left out falls back to def.
function rocOvPV(v,prof,def){
  if(v!=null&&typeof v==='object'&&!Array.isArray(v))return v[prof]!==undefined&&v[prof]!==null&&v[prof]!==''?v[prof]:def;
  return v===undefined||v===null||v===''?def:v;
}
// Room indices shown in the grid: `grid.rooms` (ids, in that order) or every
// room in config order. Overview pages and overview_tile.hidden are never tiles; a floor plan page only when
// `grid.rooms` names it and it has a picture of its own (`base_image`, 8.6.0).
function rocOvRooms(cAll,ov,prof){ // prof: without the pages left out of it (`hide`, 8.7.0)
  const rooms=(cAll&&cAll.rooms)||[],named=!!(ov&&ov.grid&&Array.isArray(ov.grid.rooms));
  const ok=function(i){const r=rooms[i];return!!r&&!r.overview&&(!r.floorplan||(named&&!!r.base_image))&&!(r.overview_tile&&r.overview_tile.hidden===true)&&!rocHidden(r,prof);};
  const g=(ov&&ov.grid)||{};
  const out=[];
  if(Array.isArray(g.rooms)){
    g.rooms.forEach(function(id){
      let i=-1;for(let k=0;k<rooms.length;k++)if(rooms[k]&&String(rooms[k].id)===String(id)){i=k;break;}
      if(i>=0&&ok(i)&&out.indexOf(i)<0)out.push(i);
    });
    return out;
  }
  for(let i=0;i<rooms.length;i++)if(ok(i))out.push(i);
  return out;
}
// "40% 60%" → {x:0.4,y:0.6}; anything unparsable → centre.
function rocOvFocus(f){
  const p=String(f==null?'':f).trim().split(/\s+/);
  const n=function(s){const v=parseFloat(s);return isNaN(v)?0.5:Math.max(0,Math.min(1,v/100));};
  return{x:p[0]?n(p[0]):0.5,y:p[1]?n(p[1]):(p[0]?n(p[0]):0.5)};
}
function rocOvMs(v,def){
  if(v===undefined||v===null||v==='')return def;
  const s=String(v).trim(),n=parseFloat(s);
  if(isNaN(n))return def;
  return Math.max(0,/ms$/i.test(s)||!/s$/i.test(s)?n:n*1000);
}
// Grid tile mode: the overview's own `grid.live`, else the nav's. A row tile's
// thumbnail is ~72-96 px wide, so a full live mini buys nothing there — it
// takes `composite` unless the grid asks for more (OVERVIEW_PLAN.md §4).
function rocOvLive(cAll,ov,style){
  const g=(ov&&ov.grid)||{},nl=(cAll&&cAll.nav&&cAll.nav.live)||'';
  const gl=g.live;
  if(gl&&gl!=='inherit')return gl==='off'?'':gl;
  if(style==='row')return(nl==='full'||nl==='custom'||nl==='composite')?'composite':nl;
  return nl;
}
// One tap toggles these. Never a siren, lock or valve; a cover only when it is a window covering —
// a garage door or gate (also `cover`) gets more-info (7.0.0-beta.4). The floor plan uses the same
// rule (RFP_TOGGLE / RFP_COVER_SAFE).
const ROC_OV_TOGGLE=['light','switch','fan','input_boolean','cover','humidifier'];
const ROC_COVER_SAFE=['blind','shade','curtain','shutter','awning'];
const ROC_OV_OFF=['off','closed','idle','standby','unavailable','unknown','docked','paused','none',''];
function rocOvChipActive(ch,states){
  const ents=ch.entities||[];
  for(const id of ents){
    const st=states&&states[id];if(!st)continue;
    if(ch.active_state!==undefined&&ch.active_state!==null){
      const a=ch.active_state;
      if(Array.isArray(a)?a.map(String).includes(st.state):st.state===String(a))return true;
    }else if(ROC_OV_OFF.indexOf(String(st.state))<0)return true;
  }
  return false;
}
// Every media_player.* id mentioned anywhere in a room's config — not an action's name
// (7.9.1: a popup remote's `perform_action: media_player.<service>` became a chip).
const ROC_OV_SVC_KEYS=['service','perform_action','action'];
function rocOvMediaIds(o,out,cfg,dep){
  out=out||[];
  if(typeof o==='string'){if(/^media_player\.[a-z0-9_]+$/.test(o)&&out.indexOf(o)<0)out.push(o);}
  else if(Array.isArray(o))o.forEach(function(x){rocOvMediaIds(x,out,cfg,dep);});
  else if(o&&typeof o==='object'){
    for(const k in o){if(ROC_OV_SVC_KEYS.indexOf(k)<0)rocOvMediaIds(o[k],out,cfg,dep);}
    if(o.action==='shared'&&(dep||0)<4)rocOvMediaIds(rocSharedAct(cfg,o.id),out,cfg,(dep||0)+1); // 8.5.0: what a shared popup holds counts for the room
  }
  return out;
}
function rocOvChipDefaultTap(id){
  const dom=String(id).split('.')[0];
  if(dom==='cover')return{condition:{entity:id,attribute:'device_class',state:ROC_COVER_SAFE},then:{action:'toggle',entity:id},else:{action:'more-info',entity:id}};
  return ROC_OV_TOGGLE.indexOf(dom)>=0?{action:'toggle',entity:id}:{action:'more-info',entity:id};
}
// State chips of one room tile. `overview_tile.chips`: omitted / 'auto' →
// derived (lights of light_controls as ONE chip, blinds with a cover control,
// media players); a list → exactly those; 'none' → no chips. Capped by `max`.
const ROC_OV_CHIPS_ALL=8; // buttons of the room you are in: more are too narrow for a finger on a phone
function rocOvChips(cAll,ri,max){
  const r=(cAll.rooms||[])[ri];if(!r)return[];
  const t=r.overview_tile||{};
  // a floor plan page (8.6.0): the players on its plan are not the room's own
  const mode=t.chips===undefined&&r.floorplan?'none':t.chips===undefined||t.chips===null||t.chips==='auto'?'auto':(Array.isArray(t.chips)?'custom':'none');
  const out=[];
  if(mode==='custom'){
    t.chips.forEach(function(ch,k){
      if(!ch)return;
      const id=typeof ch==='string'?ch:ch.entity;
      const o=typeof ch==='string'?{}:ch;
      if(!id&&!o.tap_action)return;
      out.push({key:'c'+k,entities:id?[id]:[],icon:o.icon||'',name:o.name||'',
        tap_action:o.tap_action!==undefined?o.tap_action:(id?rocOvChipDefaultTap(id):null),
        hold_action:o.hold_action!==undefined?o.hold_action:(id?{action:'more-info',entity:id}:null),
        active_state:o.active_state});
    });
  }else if(mode==='auto'){
    const m=roomMerge(cAll,ri);
    const lights=lcNormEnts(m.light_controls).map(function(e){return e.entity;}).filter(function(id){return/^(light|switch)\./.test(id);});
    if(lights.length){
      // One chip for the room's lights: any on → all off, else all on.
      let cond=null;
      for(let k=lights.length-1;k>=0;k--){const c0={entity:lights[k],state:'on'};if(cond)c0.or=cond;cond=c0;}
      out.push({key:'lights',entities:lights,icon:'mdi:lightbulb',kind:'lights',
        tap_action:{condition:cond,
          then:{action:'perform-action',perform_action:'homeassistant.turn_off',target:{entity_id:lights}},
          else:{action:'perform-action',perform_action:'homeassistant.turn_on',target:{entity_id:lights}}},
        hold_action:{action:'more-info',entity:lights[0]}});
    }
    (m.blinds||[]).forEach(function(b){
      if(!b||!b.control||!b.entity||!/^cover\./.test(b.entity))return;
      if(out.some(function(o){return o.entities.indexOf(b.entity)>=0;}))return;
      out.push({key:'bl:'+b.entity,entities:[b.entity],icon:'mdi:window-shutter',
        tap_action:{action:'toggle',entity:b.entity},hold_action:{action:'more-info',entity:b.entity}});
    });
    rocOvMediaIds(r,[],cAll).forEach(function(id){
      if(out.some(function(o){return o.entities.indexOf(id)>=0;}))return;
      out.push({key:'mp:'+id,entities:[id],icon:'mdi:cast',
        tap_action:{action:'more-info',entity:id},hold_action:{action:'more-info',entity:id}});
    });
  }
  const n=Math.max(0,parseInt(max,10));
  return isNaN(n)?out:out.slice(0,n);
}
function rocOvChipIcon(ch,hass){
  if(ch.icon)return ch.icon;
  const id=ch.entities&&ch.entities[0];
  const st=id&&hass&&hass.states?hass.states[id]:null;
  if(st&&st.attributes&&st.attributes.icon)return st.attributes.icon;
  const dom=id?String(id).split('.')[0]:'';
  return(ROC_DOMAIN_ICON&&ROC_DOMAIN_ICON[dom])||'mdi:toggle-switch';
}
// Header items: {pill:{…}} | {nav_cards:true} | {card:{…}} | a plain card config.
function rocOvHdKind(it){
  if(!it||typeof it!=='object')return'';
  if(it.pill)return'pill';
  if(it.nav_cards)return'nav_cards';
  if(it.card||it.type)return'card';
  return'';
}
// Image-decode gate for the zoom: resolves when the photo is decoded or after
// `ms`, whichever is first — never blocks the switch on a slow/broken image.
function rocOvDecode(url,ms){
  return new Promise(function(res){
    let done=false;const fin=function(){if(!done){done=true;res();}};
    setTimeout(fin,ms);
    if(!url){fin();return;}
    try{
      const im=new Image();im.src=url;
      if(im.decode)im.decode().then(fin,fin);else{im.onload=fin;im.onerror=fin;}
    }catch(_){fin();}
  });
}
// Overview CSS — injected only when the config has an overview room, so a
// config without one renders byte-for-byte as before (OVERVIEW_PLAN.md 1a.1).
const ROC_OV_CSS='.roc-ov{position:absolute;inset:0;display:grid;gap:var(--roc-ov-gap,12px);padding:var(--roc-ov-pad,12px);box-sizing:border-box;color:var(--roc-text-c);z-index:1;min-height:0;}.roc-ov-hd{grid-area:hd;display:flex;align-items:center;gap:8px;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;}.roc-ov-hd::-webkit-scrollbar,.roc-ov-side::-webkit-scrollbar,.roc-ov-grid::-webkit-scrollbar{display:none;}.roc-ov-hdi{flex:0 0 auto;min-width:0;overflow:hidden;border-radius:10px;}.roc-ov-hdi.roc-ov-grow{flex:1 1 0;}.roc-ov-side{display:flex;flex-direction:column;gap:var(--roc-ov-gap,12px);min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;}.roc-ov-side>div{flex:none;border-radius:12px;overflow:hidden;}.roc-ov-grid{grid-area:gr;display:grid;grid-template-columns:repeat(var(--roc-ov-cols,3),minmax(0,1fr));gap:var(--roc-ov-gap,12px);min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;align-content:start;}.roc-ov-grid:not(.roc-ov-fill){grid-auto-rows:max-content;}.roc-ov-grid.roc-ov-fill{grid-auto-rows:minmax(var(--roc-ov-minh,110px),1fr);align-content:stretch;}.roc-ov-empty{grid-column:1/-1;padding:24px;text-align:center;color:var(--roc-text-2-c);font-size:13px;}.roc-ovt{position:relative;border-radius:14px;overflow:hidden;cursor:pointer;background:var(--roc-surface-c);border:1px solid var(--roc-border-c);box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent;outline:none;}.roc-ovt:focus-visible{box-shadow:0 0 0 2px var(--primary-color,#03a9f4);}.roc-ov-grid:not(.roc-ov-fill) .roc-ovt-card{aspect-ratio:var(--roc-ov-aspect,4/3);}.roc-ovt-ph{position:absolute;inset:0;background-size:cover;background-position:var(--roc-ov-focus,50% 50%);overflow:hidden;border-radius:inherit;}.roc-ovt-mini{position:absolute;inset:0;overflow:hidden;pointer-events:none;}.roc-ovt-top{position:absolute;top:8px;left:8px;right:8px;z-index:2;display:flex;align-items:flex-start;justify-content:space-between;gap:6px;pointer-events:none;min-width:0;}.roc-ovt-name{font-size:13px;font-weight:600;line-height:1.35;padding:2px 8px;border-radius:6px;background:var(--roc-chip-bg-c);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;}.roc-ovt-info{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;font-size:11px;font-weight:600;line-height:1.35;font-variant-numeric:tabular-nums;flex:none;}.roc-ovt-info:empty{display:none;}.roc-ovt-chips{position:absolute;left:8px;bottom:8px;z-index:2;display:flex;gap:6px;}.roc-ovc{position:relative;width:var(--roc-ovc,40px);height:var(--roc-ovc,40px);flex:none;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(25,25,28,.62);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);color:var(--roc-text-c);display:flex;align-items:center;justify-content:center;padding:0;margin:0;cursor:pointer;--mdc-icon-size:20px;-webkit-tap-highlight-color:transparent;box-sizing:border-box;transition:background .2s ease,color .2s ease;}.roc-ovc>ha-icon{pointer-events:none;}.roc-ovc.on{background:var(--roc-active-c);color:#1a1206;border-color:transparent;}.roc-ovc.na{opacity:.45;}.roc-ov-pm .roc-ovc{--roc-ovc:44px;}.roc-ov-pm .roc-ov-hd{flex-wrap:wrap;overflow:visible;}.roc-ov-pm .roc-ov-hdi.roc-ov-grow{flex:1 1 100%;}.roc-ovt-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;padding:8px;}.roc-ovt-row .roc-ovt-ph{position:relative;inset:auto;width:var(--roc-ov-thumbw,88px);aspect-ratio:16/9;border-radius:8px;}.roc-ovt-row .roc-ovt-top{position:static;flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;}.roc-ovt-row .roc-ovt-name{background:none;padding:0;font-size:14px;max-width:100%;}.roc-ovt-row .roc-ovt-info{justify-content:flex-start;}.roc-ovt-row .roc-ovt-chips{position:static;}.roc-ov-dock{grid-area:dk;display:flex;justify-content:center;align-items:center;gap:var(--roc-ov-dgap,14px);flex-wrap:wrap;padding:2px 0;}.roc-ov-dock .ico{position:relative!important;}.roc-ov-sep{width:1px;height:26px;background:rgba(255,255,255,.18);}.roc-ovp{display:inline-flex;align-items:center;gap:6px;height:var(--roc-ovp-h,32px);padding:0 12px;border-radius:16px;background:var(--roc-chip-bg-c);border:1px solid var(--roc-border-c);color:var(--roc-text-c);font-size:13px;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums;--mdc-icon-size:18px;box-sizing:border-box;}.roc-ovp[data-tap]{cursor:pointer;}.roc-ov-ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--roc-text-2-c);--mdc-icon-size:64px;}.roc-thumb-ov{display:flex;align-items:center;justify-content:center;color:var(--roc-text-c);--mdc-icon-size:22px;background-color:var(--roc-surface-c);}';

// Auto tiles (v6.10.0, COCKPIT_PLAN.md kap.3.1/4) -- a section's `source: auto`
// + `domain:` derives extra tiles straight from `hass.states` instead of a
// tagged element, for domains listed in the schema comment. Default icon per
// domain (a tagged element's own `tile.icon`/`icon` always wins -- this only
// covers the auto-derived, unTagged case). Pure given (def, hass, exclude);
// the card calls it once per _render() (never per state tick, kap.4) and
// caches the merged list on this._secResolvedTiles -- see _render().
const ROC_DOMAIN_ICON={climate:'mdi:thermostat',cover:'mdi:window-shutter',media_player:'mdi:cast',vacuum:'mdi:robot-vacuum',fan:'mdi:fan',light:'mdi:lightbulb',switch:'mdi:toggle-switch'};
function rocAutoTiles(def,hass,exclude){
  if(!hass||!hass.states||!def||!def.domain)return[];
  const s=hass.states,pre=def.domain+'.',out=[];
  for(const eid in s){
    if(eid.indexOf(pre)!==0)continue;
    if(exclude&&exclude.has(eid))continue;
    const name=(s[eid].attributes&&s[eid].attributes.friendly_name)||eid;
    out.push({_name:name,kind:'auto',item:{id:eid,entity:eid,icon:ROC_DOMAIN_ICON[def.domain]||'mdi:help-box',tile:{name:name}},room:null});
  }
  out.sort(function(a,b){return a._name.localeCompare(b._name);});
  out.forEach(function(o){delete o._name;});
  return out;
}

// ----- Pages left out of a profile, and the room you are in (v8.7.0) -----------------------------
// hide: portrait | landscape | always on a room or a page — it is not in the strip, not among the overview's tiles
// and a swipe passes it by. A switch-room action or a link still opens it; its picture can still be used elsewhere
// (a status row's `picture`), and a floor plan's rooms still tell the heating and the cleaning what is where.
function rocHidden(r,prof){const h=r&&r.hide;return h==='always'||h===true||(!!h&&h===prof);}
// the next page in a direction that is not left out; `from` itself when there is no other
function rocStep(cAll,from,dir,prof){
  const R=(cAll&&cAll.rooms)||[],n=R.length;
  for(let k=1;k<n;k++){const i=(((from+dir*k)%n)+n)%n;if(!rocHidden(R[i],prof))return i;}
  return from;
}
// follow_mode: overview — on a phone (portrait) the room you are in is one wide tile above the others; in landscape,
// with whole photos, it is the big picture on top (8.7.1). Only for a
// device with a position of its own, by the follow button's rule; the card itself never switches rooms for it.
// A Bermuda area jumps between rooms for seconds at a time, so while the page is being looked at the tile changes
// only for a room that lasted follow_wait, and not sooner than follow_hold after a touch. When the page opens — or
// the phone wakes up — it takes the room that is true at that moment.
// Both waits are short: whoever wants to stay with a room opens it. Five seconds on a phone (portrait), whose display is
// off again after half a minute; ten in landscape, where the page is often on all day and a position that jumps shows.
// follow_wait / follow_hold set them, each per profile (8.9.0).
const ROC_FOLLOW_S={portrait:5,landscape:10},ROC_HERE_OPEN=6000;
// what counts in a profile: k = 'wait' | 'hold' → milliseconds (pure). Outside follow_mode: overview a switch by hand holds 60 s
function rocFollowMs(cAll,k,prof){
  const p=prof==='portrait'?'portrait':'landscape',d=k==='wait'||cAll.follow_mode==='overview'?ROC_FOLLOW_S[p]:60,n=parseFloat(rocOvPV(cAll['follow_'+k],p,d));
  return Math.max(0,isNaN(n)?d:n)*1000;
}
function rocHereOn(card){
  const c=card._config;
  return!!c&&c.follow_mode==='overview'&&!c._roc_mini&&!c._roc_ghost&&(!!c._roc_studio||!!card._followBtnEntity());
}
// the room of the position now, or -1: not known, or not one of the tiles. A device that never moves (a tablet on the
// wall) can name its room instead of a sensor (8.7.1).
function rocHereRead(card,rooms){
  const id=card._followBtnEntity(),s=id&&card._hass&&card._hass.states[id],i=s?roomMatch(card._config,s.state):(id&&String(id).indexOf('.')<0?roomMatch(card._config,id):-1);
  return rooms.indexOf(i)>=0?i:-1;
}
// Once a render of the overview: which room is the wide tile. Not known → on a phone the
// first one, so the page keeps its shape; in landscape (`lead`) none, the plain page, until it is known.
function rocHereStart(card,rooms,lead){
  const again=card._hereRooms&&rooms.indexOf(card._here)>=0,i=again?card._here:rocHereRead(card,rooms);
  if(!again){rocIdleListen();card._hereT0=Date.now();card._hereC=-1;}
  card._here=i>=0?i:(lead&&!(card._config&&card._config._roc_studio)?-1:rooms[0]);card._hereRooms=rooms.slice();
  rocHereWatch(card);
  return card._here;
}
function rocHereWatch(card){
  if(!card._hereRooms||card._hereVis)return;
  card._hereVis=function(){if(document.visibilityState==='visible')rocHereOpen(card);};document.addEventListener('visibilitychange',card._hereVis);
}
// off: another page is shown; without it the card only left the document and may come back
function rocHereStop(card,off){
  clearTimeout(card._hereTm);if(off)card._hereRooms=null;
  if(card._hereVis){document.removeEventListener('visibilitychange',card._hereVis);card._hereVis=null;}
}
// the page is seen again: what is true now, without waiting
function rocHereOpen(card){
  if(!card._hereRooms)return;
  card._hereT0=Date.now();card._hereC=-1;rocHereTick(card);
}
// With every state of the overview, and when a wait is over.
function rocHereTick(card){
  const L=card._hereRooms;if(!L)return;
  clearTimeout(card._hereTm);
  const now=Date.now(),i=rocHereRead(card,L);
  if(i<0||i===card._here){card._hereC=-1;return;}
  if(i!==card._hereC){card._hereC=i;card._hereCT=now;}
  const c=card._config,open=now-card._hereT0<ROC_HERE_OPEN&&ROC_ACTIVE_T<=card._hereT0; // the states come a moment after the phone wakes
  let due=open?now:Math.max(card._hereCT+rocFollowMs(c,'wait',card._profile),ROC_ACTIVE_T+rocFollowMs(c,'hold',card._profile));
  if(card._ovAnim)due=Math.max(due,now+500);
  if(now>=due)rocHereMove(card,i);
  else card._hereTm=setTimeout(function(){if(card.isConnected)rocHereTick(card);},due-now+20);
}
// Two tiles change places; nothing is rendered again, the live pictures move with them.
function rocHereMove(card,i){
  if(card._here<0){card._rendered=false;card._render();return;} // known at last: the page gets its big picture
  const sr=card.shadowRoot,host=sr&&sr.querySelector('[data-ov-me]'),grid=sr&&sr.querySelector('[data-ov-grid]');
  const at=function(ri){return grid.querySelector('.roc-ovt[data-ovt="'+ri+'"]');},lead=!host&&!!grid&&grid.hasAttribute('data-ov-lead'),neu=(host||lead)&&grid&&at(i);if(!neu)return;
  const old=lead?at(card._here):host.firstElementChild,L=card._hereRooms;let next=null;
  for(let k=L.indexOf(card._here)+1;k<L.length&&!next;k++)if(L[k]!==i)next=at(L[k]);
  if(lead){if(old)grid.insertBefore(old,next);grid.insertBefore(neu,grid.firstElementChild);}else{host.appendChild(neu);if(old)grid.insertBefore(old,next);}
  card._here=i;card._hereC=-1;
  rocOvLayout(card);
  if(!rocReducedMotion())[lead?neu:host,old].forEach(function(e){if(e&&e.animate)e.animate([{opacity:.25},{opacity:1}],{duration:350,easing:'ease'});});
}
// The room you are in shows all its buttons, the other tiles the first ones (8.9.0): the tiles trade places without a
// render, so every tile has them all and `more` are hidden. On a phone more than three get a line of their own.
const ROC_ME_CSS=".roc-ovc.more{display:none;}[data-ov-me] .roc-ovc.more,[data-ov-lead]>.roc-ovt:first-child .roc-ovc.more{display:flex;}"
  // a phone on its side: the big picture is too narrow for more than the first ones beside the name
  +"@container (max-width:520px){[data-ov-lead]>.roc-ovt:first-child .roc-ovc.more{display:none;}}@container (min-width:520.1px){[data-ov-lead]>.roc-ovt:first-child .many{flex:0 1 auto;min-width:0;}[data-ov-lead]>.roc-ovt:first-child .many .roc-ovc{flex:0 1 var(--roc-ovc,40px);min-width:28px;}}"
  +"[data-ov-me] .roc-ovt>.roc-ovt-chips.many{right:9px;}[data-ov-me] .roc-ovt>.roc-ovt-chips.many .roc-ovc{flex:0 1 var(--roc-ovc,40px);min-width:0;}"
  +".roc-ov-me{grid-area:me;position:relative;height:134px;min-width:0;}.roc-ov-me .roc-ovt{width:100%!important;height:100%;aspect-ratio:auto!important;}"
  +".roc-ov-me .roc-ovt-bar{position:absolute;left:0;right:0;bottom:0;height:auto;padding:34px 10px 9px 13px;align-items:flex-end;gap:8px;background:linear-gradient(transparent,rgba(0,0,0,.72) 62%);container-type:normal;}.roc-ov-me .roc-ovt-bar .roc-ovt-name{flex:0 1 auto;min-width:40px;font-size:17px;line-height:1.5;letter-spacing:-.2px;}"
  +".roc-ov-me .roc-ovt-bar .roc-ovt-info{flex:1 1 auto;min-width:0;display:grid;grid-template-columns:auto auto;justify-content:start;align-items:center;gap:0 7px;font-size:11px;line-height:1.2;}.roc-ov-me .roc-ovt-bar .roc-ovt-info>*{background:none;padding:0;grid-column:2;white-space:nowrap;}.roc-ov-me .roc-ovt-bar .roc-ovt-info>:first-child{grid-column:1;grid-row:1/span 3;font-size:20px;}"
  +".roc-ov-me .roc-ovt-bar .roc-ovt-chips{gap:7px;}.roc-ov-me .roc-ovt-bar .roc-ovc{--roc-ovc:42px;background:rgba(40,42,48,.82);}.roc-ov-me .roc-ovt-bar .roc-ovc.on{background:var(--roc-active-c);}"
  +".roc-ov-me .roc-ovt-bar.many{flex-wrap:wrap;gap:4px 8px;}.roc-ov-me .roc-ovt-bar .many{flex:1 1 100%;}.roc-ov-me .roc-ovt-bar .many .roc-ovc{flex:1 1 0;min-width:0;width:auto;border-radius:21px;}";
// ----- Cross-room signals (v6.48.0, OVERVIEW_PLAN.md §9, V7_PLAN.md §6.4 / Phase 6) -------------
// The "relationships across rooms" a strip of photos cannot show, computed once for the whole card
// and drawn by both the overview tiles and the floor plan:
//   presence  — who is in which room: entities whose state names a room (Bermuda's area sensors,
//               the card's own room_entity) — matched like presence follow does (roomMatch);
//   attention — section tiles collected from a room that are in their active_state (the washing
//               machine runs → a badge on the hall);
//   vacuum    — the room an AnyVac vacuum is cleaning right now (vacuum_room_name while
//               in_cleaning, V7_PLAN §7a).
// Pure functions of the config and the states; nothing here runs unless a page asks for them.
// overview.signals: true | {presence: true | entity | [entities], attention, vacuum} (opt-in).
function rocSigCfg(v){
  if(v===true)return{presence:true,attention:true,vacuum:true};
  if(!v||typeof v!=='object')return null;
  return{presence:v.presence===undefined?true:v.presence,attention:v.attention!==false,vacuum:v.vacuum!==false};
}
// Presence entities: an explicit entity / list, else the card's presence entity (fallback).
function rocSigPersons(v,fallback){
  const l=Array.isArray(v)?v:(typeof v==='string'&&v?[v]:[]);
  const ids=l.map(function(x){return x&&typeof x==='object'?x.entity:x;}).filter(function(x){return typeof x==='string'&&x;});
  if(ids.length||v===false)return ids;
  return fallback?[fallback]:[];
}
// AnyVac map sensors in Home Assistant (the contract's markers) — scanned once per render.
function rocAnyvacIds(states){
  const out=[];
  for(const id in(states||{})){
    if(id.indexOf('sensor.')!==0)continue;
    const a=states[id]&&states[id].attributes;
    if(a&&Number(a.schema_version)>=3&&a.home_frame&&Array.isArray(a.rooms))out.push(id);
  }
  return out.sort();
}
function rocSigName(st,id){
  const a=(st&&st.attributes)||{};
  return String(a.friendly_name||id||'').replace(/\s+(area|room|location|presence|poloha|místnost)$/i,'');
}
// The vacuums cleaning now: [{id, name, room (the map's room name), key (its home_room_id)}]
function rocSigVacuums(states,ids){
  const out=[];
  (ids||[]).forEach(function(id){
    const st=states&&states[id],a=st&&st.attributes;
    if(!a||!a.in_cleaning||!a.vacuum_room_name)return;
    const r=(a.rooms||[]).find(function(x){return x&&x.name===a.vacuum_room_name;});
    out.push({id:id,name:String(a.friendly_name||id).replace(/\s*AnyVac.*$/i,'').replace(/\s+map$/i,''),room:String(a.vacuum_room_name),key:r&&r.home_room_id?String(r.home_room_id):''});
  });
  return out;
}
// Per card room: {here: [{id, name}], att: n, attIcon, vac: [names]}.
// o: {persons: [ids], anyvac: [ids], sections: rocCollectSections(cAll) result, presence, attention, vacuum}
function rocRoomSignals(cAll,states,o){
  const rooms=Array.isArray(cAll&&cAll.rooms)?cAll.rooms:[];
  const out=rooms.map(function(){return{here:[],att:0,attIcon:'',vac:[]};});
  states=states||{};o=o||{};
  if(o.presence!==false)(o.persons||[]).forEach(function(id){
    const st=states[id];if(!st)return;
    const ri=roomMatch(cAll,st.state);
    if(ri>=0)out[ri].here.push({id:id,name:rocSigName(st,id)});
  });
  if(o.attention!==false)(o.sections||[]).forEach(function(sec){
    (sec.tiles||[]).forEach(function(entry){
      if(!entry.room)return;
      const ri=rooms.indexOf(entry.room);if(ri<0)return;
      const td=rocTileDef(entry);
      if(td.entity&&rocTileActive(td,states[td.entity])){out[ri].att++;if(!out[ri].attIcon)out[ri].attIcon=td.icon||'';}
    });
  });
  if(o.vacuum!==false)rocSigVacuums(states,o.anyvac).forEach(function(v){
    // a floor plan room imported from that map knows its card room exactly (anyvac_room)
    let ri=-1;
    if(v.key)rooms.some(function(r){
      const fp=r&&r.floorplan;if(!fp||typeof fp!=='object'||!Array.isArray(fp.rooms))return false;
      const pr=fp.rooms.find(function(x){return x&&String(x.anyvac_room||'')===v.key&&x.room!=null;});
      if(pr){ri=rooms.findIndex(function(x){return x&&String(x.id)===String(pr.room);});return ri>=0;}
      return false;
    });
    if(ri<0)ri=roomMatch(cAll,v.room);
    if(ri>=0)out[ri].vac.push(v.name);
  });
  return out;
}
// Entities whose state changes a signal (the card's change detection adds them).
function rocSigEntities(o,sections){
  const ids=[];
  (o.persons||[]).forEach(function(id){ids.push(id);});
  (o.anyvac||[]).forEach(function(id){ids.push(id);});
  (sections||[]).forEach(function(sec){(sec.tiles||[]).forEach(function(entry){if(entry.room){const td=rocTileDef(entry);if(td.entity)ids.push(td.entity);}});});
  return ids;
}
function rocSigAny(cAll){
  return!!(cAll&&Array.isArray(cAll.rooms)&&cAll.rooms.some(function(r){return r&&r.overview&&typeof r.overview==='object'&&rocSigCfg(r.overview.signals);}));
}
// The badges of one overview tile (who is here, active tiles, the vacuum).
function rocSigBadges(x){
  if(!x)return'';
  let h='';
  if(x.here.length)h+='<span class="roc-sig-b roc-sig-here" title="'+escA(x.here.map(function(p){return p.name;}).join(', '))+'"><ha-icon icon="mdi:account"></ha-icon>'+(x.here.length>1?x.here.length:'')+'</span>';
  if(x.att)h+='<span class="roc-sig-b roc-sig-att"><ha-icon icon="'+escA(x.attIcon||'mdi:bell-ring')+'"></ha-icon>'+(x.att>1?x.att:'')+'</span>';
  if(x.vac.length)h+='<span class="roc-sig-b roc-sig-vac" title="'+escA(x.vac.join(', '))+'"><ha-icon icon="mdi:robot-vacuum"></ha-icon></span>';
  return h;
}
const ROC_SIG_CSS='.roc-ovt.roc-ovt-here::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 2px var(--roc-sig-here,#7ee0b5),inset 0 0 16px rgba(126,224,181,.35);z-index:2;pointer-events:none;}'
  +'.roc-ovt-sig{position:absolute;right:8px;bottom:8px;z-index:3;display:flex;gap:4px;pointer-events:none;}'
  +'.roc-ovt-row .roc-ovt-sig{top:4px;right:4px;bottom:auto;}'
  +'.roc-ovt-sig:empty{display:none;}'
  +'.roc-sig-b{display:inline-flex;align-items:center;gap:2px;height:24px;min-width:24px;justify-content:center;padding:0 6px;box-sizing:border-box;border-radius:12px;background:var(--roc-chip-bg-c);color:var(--roc-text-c);font-size:11px;font-weight:700;--mdc-icon-size:15px;}'
  +'.roc-sig-att{background:var(--roc-active-c);color:#1a1206;}.roc-sig-vac{background:#03a9f4;color:#fff;}.roc-sig-here{background:#7ee0b5;color:#06281a;}';
// ----- Overview: whole photos, the weather and the home's state in words (v8.4.0) ----------------
// Three opt-in parts of the overview page; a config without them renders as before:
//   grid.photo: whole — no photo is cropped: the tiles of a row share one height and each is as wide as its
//     photo needs; the column beside them takes what is left. grid.labels: under | over the photo.
//   weather — the card's own sky (room-weather-window) with the temperature, the wind and the next days.
//   status — rows that say how the home is doing; a row can be there only while it has something to say.
const ROC_OV2_STR={
  en:{feels:'feels like {t}',wind:'wind {w}',hum:'humidity {h}',today:'Today',to:'{a} to {b}°',
    target:'target {t}',heat_1:'{r} is heating',heat_n:'{n} rooms are heating',heat_0:'The heating rests',heat_ok:'Every room is warm enough',heat_p:'The heating is paused',heat_s0:'Resting',heat_sn:'{n} rooms',heat_sp:'Paused',since:'since {t}',
    wat_h:'Water {t}, heating',wat_t:'To {g}',wat:'Hot water {t}',wat_g:'Target {t}',ready:'ready at {t}',low:'Low tariff',high:'High tariff',until:'Until {t}',
    ap_0:'The appliances rest',ap_1:'{a} is running',ap_n:'{n} appliances are running',left:'{t} left',min:'{m} min',hm:'{h} h {m} min',hh:'{h} h',
    va_0:'The vacuums are docked',va_1:'{v} is cleaning',va_n:'{n} vacuums are cleaning',va_e:'A vacuum needs help',va_tap:'Pick rooms',
    ba_1:'Low battery {p}',ba_n:'Low batteries: {n}',up_1:'An update is ready',up_n:'Updates ready: {n}',s_w:'{a} → {b}°',s_wat:'Water {t}',s_at:'at {t}',s_heat:'heating',s_low:'Low',s_high:'High',s_run:'{n} running',s_cl:'Cleaning',s_err:'Needs help',s_bat:'Battery',s_batn:'{n} low',s_up:'Updates',more:'+{n}',ns:'The home now'},
  cs:{feels:'pocitově {t}',wind:'vítr {w}',hum:'vlhkost {h}',today:'Dnes',to:'{a} až {b}°',
    target:'cíl {t}',heat_1:'Topí {r}',heat_n:'Topí {n} místnosti',heat_n5:'Topí {n} místností',heat_0:'Topení odpočívá',heat_ok:'Všude je dost teplo',heat_p:'Topení má pauzu',heat_s0:'Netopí',heat_sn:'Topí {n}',heat_sp:'Pauza',since:'od {t}',
    wat_h:'Voda {t}, ohřívá se',wat_t:'Na {g}',wat:'Teplá voda {t}',wat_g:'Cíl {t}',ready:'hotovo v {t}',low:'Nízký tarif',high:'Vysoký tarif',until:'Do {t}',
    ap_0:'Spotřebiče stojí',ap_1:'{a} běží',ap_n:'Běží {n} spotřebiče',ap_n5:'Běží {n} spotřebičů',left:'Zbývá {t}',min:'{m} min',hm:'{h} h {m} min',hh:'{h} h',
    va_0:'Vysavače v doku',va_1:'{v} uklízí',va_n:'Uklízí {n} vysavače',va_n5:'Uklízí {n} vysavačů',va_e:'Vysavač potřebuje pomoc',va_tap:'Vybrat místnosti',
    ba_1:'Slabá baterie {p}',ba_n:'Slabé baterie: {n}',up_1:'Je tu aktualizace',up_n:'Aktualizace: {n}',s_w:'{a} → {b}°',s_wat:'Voda {t}',s_at:'v {t}',s_heat:'ohřívá se',s_low:'NT',s_high:'VT',s_run:'{n} běží',s_cl:'Uklízí',s_err:'Pomoc',s_bat:'Baterie',s_batn:'{n} slabé',s_up:'Aktualizace',more:'+{n}',ns:'Stav domácnosti'}
};
const ROC_WX_NAME={
  en:{'clear-night':'Clear',cloudy:'Cloudy',fog:'Fog',hail:'Hail',lightning:'Thunder','lightning-rainy':'Thunderstorm',partlycloudy:'Partly cloudy',pouring:'Pouring',rainy:'Rain',snowy:'Snow','snowy-rainy':'Sleet',sunny:'Sunny',windy:'Windy','windy-variant':'Windy',exceptional:'Exceptional'},
  cs:{'clear-night':'Jasno',cloudy:'Zataženo',fog:'Mlha',hail:'Kroupy',lightning:'Bouřka','lightning-rainy':'Bouřka s deštěm',partlycloudy:'Polojasno',pouring:'Liják',rainy:'Déšť',snowy:'Sněžení','snowy-rainy':'Déšť se sněhem',sunny:'Slunečno',windy:'Větrno','windy-variant':'Větrno',exceptional:'Výjimečné počasí'}};
function rocO2T(lang,k,v){const t=ROC_OV2_STR[lang]||ROC_OV2_STR.en;if(v&&v.n>4&&t[k+'5'])k+='5';let s=t[k]!=null?t[k]:(ROC_OV2_STR.en[k]!=null?ROC_OV2_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return rocCsAt(lang,s);}
function rocO2Time(lang,v){const d=v instanceof Date?v:new Date(v);return isNaN(d)?'':d.toLocaleTimeString(lang,rocTO({hour:'numeric',minute:'2-digit'}));}
function rocO2Deg(lang,v,d){return isFinite(v)?rocHcFmt(lang,v,d==null?1:d)+'°':'—';}
// minutes → "20 min", "1 h", "1 h 20 min"
function rocO2Dur(lang,m){m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?(r?rocO2T(lang,'hm',{h:h,m:r}):rocO2T(lang,'hh',{h:h})):rocO2T(lang,'min',{m:r});}
// what is left of a programme, in minutes: a timestamp, "h:mm:ss", or a number in h / min / s (pure)
function rocO2Left(st,now){
  if(!st)return NaN;
  const s=String(st.state),a=st.attributes||{};
  if(/^\d{4}-\d\d-\d\dT/.test(s)){const m=(Date.parse(s)-(now||Date.now()))/60000;return m>0?m:NaN;}
  const h=/^(\d+):(\d\d)(?::(\d\d))?$/.exec(s);if(h)return+h[1]*60+ +h[2];
  const n=parseFloat(s);if(!isFinite(n)||n<=0)return NaN;
  const u=String(a.unit_of_measurement||'min').toLowerCase();
  return u==='h'||u==='hours'?n*60:(u==='s'||u==='seconds'?n/60:n);
}

// ----- whole photos: the sizes -------------------------------------------------------------------
function rocOvWhole(ov){return!!(ov&&ov.grid&&ov.grid.photo==='whole');}
function rocOvLabels(ov,prof){const g=(ov&&ov.grid)||{};return rocOvPV(g.labels,prof,'under')==='over'?'over':'under';}
// where the picture sits in its box — a letterboxed photo (image_fit: contain) is cut exactly along its edges
function rocOvWholeFocus(cAll,ri,prof){
  const r=roomMerge(cAll,ri),a=String(tVal(r.image_align,prof)||'center');
  return{x:0.5,y:a==='top'?0:(a==='bottom'?1:0.5)};
}
// Rows of whole photos (pure). ars: each tile's width : height; W, H: the space; gap; bar: the label strip under a photo;
// cols: tiles a row, 0 = the number that shows the photos biggest; fitH: stay inside H (else the width decides).
// → {w: the width used, rows: [{h, tiles: [{i, w}]}], h: total height, cols}
function rocOvJustify(ars,W,H,gap,bar,cols,fitH){
  const n=ars.length;if(!n||!(W>0))return null;
  const one=function(c){
    const rows=[];for(let i=0;i<n;i+=c)rows.push(ars.slice(i,i+c).map(function(a,k){return{i:i+k,a:a};}));
    const sum=rows.map(function(r){return r.reduce(function(s,t){return s+t.a;},0);});
    // an unfinished last row keeps the size of the others instead of growing over the page
    const full=rows.filter(function(r){return r.length===c;}).map(function(r){return sum[rows.indexOf(r)];}),avg=full.length?full.reduce(function(s,x){return s+x;},0)/full.length:0;
    const A=rows.map(function(r,k){return r.length<c?Math.max(sum[k],avg):sum[k];}),g=rows.map(function(r){return gap*((r.length<c&&avg?c:r.length)-1);});
    let w=W;
    if(fitH&&H>0){
      const free=H-gap*(rows.length-1)-(bar||0)*rows.length;
      const inv=A.reduce(function(s,a){return s+1/a;},0),add=A.reduce(function(s,a,k){return s+g[k]/a;},0);
      w=Math.min(W,(free+add)/inv);
    }
    if(!(w>gap*c+c*40))return null;
    const out=rows.map(function(r,k){const h=(w-g[k])/A[k];return{h:h,tiles:r.map(function(t){return{i:t.i,w:h*t.a};})};});
    const area=out.reduce(function(s,r){return s+r.tiles.reduce(function(q,t){return q+t.w*r.h;},0);},0);
    return{w:w,rows:out,cols:c,area:area,h:out.reduce(function(s,r){return s+r.h+(bar||0);},0)+gap*(rows.length-1)};
  };
  if(cols>0)return one(Math.min(cols,n))||one(1);
  let best=null;for(let c=1;c<=Math.min(6,n);c++){const r=one(c);if(r&&(!best||r.area>best.area*1.02))best=r;}
  return best;
}
// Landscape without a set number of columns (8.7.1): rows as even as the count allows, the shorter ones first, and each
// fills the width — five rooms are two big and three smaller, not three and a gap. bar(w): the label strip of a tile that
// wide, a height a row; lead: the first tile has a row of its own (the room you are in). → like rocOvJustify, rows with `bar`
function rocOvFill(ars,W,H,gap,bar,lead){
  const n=ars.length;if(!n||!(W>0)||!(H>0))return null;
  const split=function(k,r){const o=[];for(let i=0;i<r;i++)o.push(Math.floor(k/r)+(i>=r-k%r?1:0));return o;};
  const one=function(len){
    let at=0;const rows=len.map(function(c){const r=ars.slice(at,at+c).map(function(a,k){return{i:at+k,a:a};});at+=c;return r;});
    const A=rows.map(function(r){return r.reduce(function(s,t){return s+t.a;},0);}),g=rows.map(function(r){return gap*(r.length-1);});
    const inv=A.reduce(function(s,a){return s+1/a;},0),add=A.reduce(function(s,a,k){return s+g[k]/a;},0);
    let bars=rows.map(function(){return bar(Infinity);}),w=0,hs=[];
    for(let t=0;t<4;t++){
      w=Math.min(W,(H-gap*(rows.length-1)-bars.reduce(function(s,x){return s+x;},0)+add)/inv);hs=A.map(function(a,k){return(w-g[k])/a;});
      const nb=rows.map(function(r,k){return Math.max(bars[k],bar(Math.min.apply(null,r.map(function(q){return q.a;}))*hs[k]));}),same=nb.join()===bars.join();
      bars=nb;if(same)break;
    }
    if(hs.some(function(h){return!(h>24);}))return null;
    const out=rows.map(function(r,k){return{h:hs[k],bar:bars[k],tiles:r.map(function(q){return{i:q.i,w:hs[k]*q.a};})};});
    return{w:w,rows:out,cols:Math.max.apply(null,len),area:hs.reduce(function(s,h,k){return s+(w-g[k])*h;},0),h:hs.reduce(function(s,h,k){return s+h+bars[k];},0)+gap*(rows.length-1)};
  };
  let best=null;const m=lead&&n>1?n-1:n;
  for(let r=1;r<=m;r++){const x=one((lead&&n>1?[1]:[]).concat(split(m,r)));if(x&&(!best||x.area>best.area*1.02))best=x;}
  return best;
}
const ROC_IMG_AR={};
// width : height of what a room shows: the photo itself when it is letterboxed, else the room's own box
function rocOvAspect(cAll,ri,prof,done){
  const r=roomMerge(cAll,ri),box=rocRatio(tVal(r.aspect_ratio,prof))||16/9,u=r.base_image;
  const free=tVal(r.image_fit,prof)==='contain'||r.lock_aspect===true||r.lock_aspect==='auto';
  if(!free||!u||r.base_camera)return box;
  if(ROC_IMG_AR[u]>0)return ROC_IMG_AR[u];
  if(ROC_IMG_AR[u]===undefined&&typeof Image!=='undefined'){
    ROC_IMG_AR[u]=0;const im=new Image();
    im.onload=function(){if(im.naturalWidth>0&&im.naturalHeight>0){ROC_IMG_AR[u]=im.naturalWidth/im.naturalHeight;if(done)done();}};
    im.onerror=function(){delete ROC_IMG_AR[u];};im.src=u;
  }else if(done&&ROC_IMG_AR[u]===0)setTimeout(done,400);
  return box;
}
// The launchers with their names: one row while every name fits (a longer name takes more of it), else as few
// even rows as it takes — never one launcher alone on a line of its own.
function rocOvDockFit(card){
  const d=card.shadowRoot&&card.shadowRoot.querySelector('.roc-ov-dock.lab'),n=d?d.querySelectorAll('.ico').length:0;
  if(!n||!(d.clientWidth>0))return;
  for(let r=1,last=0;r<=n;r++){
    const c=Math.ceil(n/r);if(c===last)continue;last=c;
    if(d.style.getPropertyValue('--roc-dk')!==String(c))d.style.setProperty('--roc-dk',String(c));
    if(d.scrollWidth<=d.clientWidth+1)return;
  }
}
// The page is laid out when its size or the grid's changes. While the page keeps its size, only a few times a second: a layout
// that answers its own change must end, whatever the reason (8.8.4). → (size, now) → may it be laid out
function rocOvCalm(){
  let k='',t=0,n=0;
  return function(key,now){if(key!==k||now-t>1000){k=key;t=now;n=0;}return++n<=8;};
}
// Lays the page out: the tiles' sizes, and in landscape the width of the column beside them.
const ROC_OV_SIDE_MIN=286,ROC_OV_SIDE_MAX=700;
function rocOvLayout(card){
  const sr=card.shadowRoot,root=sr&&sr.querySelector('[data-ov-root]'),grid=root&&root.querySelector('[data-ov-grid]');
  const cAll=card._config,ov=cAll&&rocOvCfg(cAll,card._roomIdx);
  if(!grid||!rocOvWhole(ov)||!grid.classList.contains('roc-ov-whole'))return;
  const prof=root.classList.contains('roc-ov-pm')?'portrait':'landscape',land=prof==='landscape';
  const tiles=[].slice.call(grid.children).filter(function(t){return t.hasAttribute('data-ovt');});if(!tiles.length)return;
  const cs=getComputedStyle(root),px=function(v){return parseFloat(v)||0;};
  const inner=root.clientWidth-px(cs.paddingLeft)-px(cs.paddingRight);if(!(inner>0))return;
  const gap=px(getComputedStyle(grid).columnGap)||0,rg=px(cs.columnGap);
  const auto=land&&root.hasAttribute('data-ov-auto'),W=auto?inner-ROC_OV_SIDE_MIN-rg:grid.clientWidth;let H=grid.clientHeight;
  const again=function(){clearTimeout(card._ovLayT);card._ovLayT=setTimeout(function(){if(card.isConnected)rocOvLayout(card);},30);};
  const ars=tiles.map(function(t){return rocOvAspect(cAll,+t.getAttribute('data-ovt'),prof,again);});
  const under=grid.classList.contains('roc-ov-under'),anyChip=!!grid.querySelector('.roc-ovc');
  const cols=parseInt(rocOvPV(ov.grid.columns,prof,land?0:2),10)||0;
  // a tile's border: outside the photo. Not offsetWidth - clientWidth: both are rounded, so at a scale of 125 % the border was
  // 1 or 2 px by where the tile happened to end, and the page moved to and fro for ever (8.8.4)
  const ts=getComputedStyle(tiles[0]),bd=px(ts.borderLeftWidth)+px(ts.borderRightWidth);
  const calc=function(bar){return rocOvJustify(ars,W-bd,H-bd,gap+bd,bar,cols,land&&H>60);};
  // one line of label under a wide photo, two under a narrow one
  let two=false,bar=under?52:0;
  const fill=land&&!cols&&H>60?rocOvFill(ars,W-bd,H-bd,gap+bd,function(w){return!under?0:(w<300?(anyChip?76:36):52);},grid.hasAttribute('data-ov-lead')):null;
  let J=fill||calc(bar);if(!J)return;
  if(!fill&&under&&J.rows.some(function(r){return r.tiles.some(function(t){return t.w<300;});})){two=true;bar=anyChip?76:36;J=calc(bar)||J;}
  // rows as wide as the page can still be too low for it; the photos stay whole, so the labels and the space between take a part
  const spare=fill?Math.max(0,H-bd-J.h):0,pad=under&&fill?Math.min(20,spare/J.rows.length*.5):0,rgap=fill&&J.rows.length>1?Math.min(14,(spare-pad*J.rows.length)/J.rows.length*.5):0;
  if(land)grid.style.rowGap=rgap>1?(gap+rgap).toFixed(1)+'px':'';
  // A phone: the rooms come first. While they do not fit, the status rows that have nothing to report give way,
  // and on a page with room to spare the labels take it, so the page ends at the dock.
  let grow=0;
  if(!land){
    const V=(card._ovSt||[]).filter(function(v){return v.want;});
    V.forEach(function(v){v.el.hidden=false;});
    const less=V.filter(function(v){return!v.active;}).reverse().concat(V.filter(function(v){return v.active;}).reverse());
    H=grid.clientHeight;
    while(J.h+bd>H+1&&less.length>2){less.shift().el.hidden=true;H=grid.clientHeight;}
    // the room you are in takes what the others leave, within reason (8.7.0)
    const me=root.querySelector('[data-ov-me]');
    if(me&&H>0){const all=H+me.offsetHeight,h=Math.round(Math.max(104,Math.min(W/1.8,all-bd-J.h)));if(Math.abs(h-me.offsetHeight)>.5)me.style.height=h+'px';H=all-h;}
    if(under&&H>0)grow=Math.max(0,Math.min(24,(H-bd-J.h)/J.rows.length));
  }
  grid.classList.toggle('roc-ov-two',two);grid.style.setProperty('--roc-ov-bar',(bar+grow).toFixed(1)+'px');
  J.rows.forEach(function(r){r.tiles.forEach(function(t){
    const el=tiles[t.i];if(fill){el.classList.toggle('roc-ov-two',r.bar!==52&&under);el.style.setProperty('--roc-ov-bar',(r.bar+pad).toFixed(1)+'px');}
    const w=Math.floor((t.w+bd)*10)/10+'px',h=(Math.round(r.h*10)/10)+'px';
    if(el.style.width!==w)el.style.width=w;if(el.style.getPropertyValue('--roc-ovt-h')!==h)el.style.setProperty('--roc-ovt-h',h);
  });});
  if(auto){
    const g=Math.ceil(J.w+bd)+1,left=inner-rg-g,c=left>ROC_OV_SIDE_MAX?ROC_OV_SIDE_MAX+'px minmax(0,1fr)':'minmax(0,1fr) '+g+'px';
    if(root.style.gridTemplateColumns!==c)root.style.gridTemplateColumns=c;
  }
}

// ----- the markup of the side column's own parts ---------------------------------------------------
function rocOvWxCfg(ov,hass){
  const w=ov&&ov.weather;if(!w)return null;
  const o=typeof w==='object'?w:{},e=o.entity||RoomWeatherWindow.getStubConfig(hass).entity;
  if(!e)return null;
  const d=parseInt(o.forecast,10);
  return{entity:String(e),days:isNaN(d)?4:Math.max(0,Math.min(6,d)),sky:o.sky!==false,hum:o.humidity===false?null:(typeof o.humidity==='string'&&o.humidity?o.humidity:''),tap:o.tap_action!==undefined?o.tap_action:{action:'more-info',entity:String(e)},hold:o.hold_action};
}
const ROC_ST_TYPES=['entity','heating','hot_water','tariff','appliances','vacuums','battery','updates'];
const ROC_ST_ICON={heating:'mdi:fire',hot_water:'mdi:water',tariff:'mdi:flash',appliances:'mdi:washing-machine',vacuums:'roc:vacuum',battery:'mdi:battery-alert-variant-outline',updates:'mdi:package-up',entity:'mdi:information-outline'};
function rocOvRows(ov){
  const s=ov&&ov.status,l=s&&Array.isArray(s.rows)?s.rows:[];
  return l.filter(function(r){return r&&(typeof r==='string'||typeof r==='object');}).map(function(r){
    const o=typeof r==='string'?{type:r}:r;
    return Object.assign({},o,{type:ROC_ST_TYPES.indexOf(o.type)>=0?o.type:'entity'});
  });
}
function rocTmpl(v){return typeof v==='string'&&/\{\{|\{%/.test(v);}
// status.rows[].picture (8.7.0): a room whose picture — the photo with its live overlays — the row shows
function rocOvPicRoom(cAll,r){
  const id=r&&r.picture;if(id==null||id==='')return-1;
  return((cAll&&cAll.rooms)||[]).findIndex(function(x){return x&&String(x.id)===String(id)&&!!x.base_image&&!x.overview;});
}
function rocOvPics(cAll,rows){const o=[];rows.forEach(function(r,i){if(rocOvPicRoom(cAll,r)>=0)o.push(i);});return o;}
// a phone with such a row: the weather and one tile for the other rows share a line (the tile is nav.status's own)
function rocOvPairHtml(wx,tile){return wx||tile?'<div class="roc-ovpair'+(wx&&tile?'':' one')+'">'+wx+(tile?rocNsHtml('').replace('class="roc-nst"','class="roc-nst ovp"'):'')+'</div>':'';}
// pics: the rows with a picture. A phone's overview shows only those (the tile stands for the rest); `side` (8.8.0) — the
// column in landscape and the panel — every row, with its chart
function rocOvStatusHtml(rows,pics,side){
  const only=!side&&pics&&pics.length?pics:null,P=pics||[];
  return rows.length?'<div class="roc-ovs" data-ov-st>'+rows.map(function(r,i){
    if(only&&only.indexOf(i)<0)return'';
    return'<button type="button" class="roc-ovs-r'+(P.indexOf(i)>=0?' wp':(side&&rocScOn(r)?' wc':''))+'" data-ovs="'+i+'" hidden>'+(P.indexOf(i)>=0?'<span class="pic" data-ovs-pic="'+i+'"></span>':'')+rocLensIconHtml('ovs'+i,r.icon||ROC_ST_ICON[r.type],'26px')+'<span class="s"><b></b><span></span></span>'+(side&&rocScOn(r)&&P.indexOf(i)<0?'<span class="ch" hidden></span>':'')+'</button>';
  }).join('')+'</div>':'';
}
function rocOvWxHtml(w){
  return w?'<div class="roc-ovx" data-ov-wx role="button" tabindex="0">'+(w.sky?'<room-weather-window data-ov-sky></room-weather-window>':'')
    +'<div class="x-in"><div class="x-hd"><b data-wx-t></b><span data-wx-s></span></div>'+(w.days?'<div class="x-fc" data-wx-f></div>':'')+'</div></div>':'';
}
const ROC_OV2_CSS=".roc-ov-pm.roc-ov-w{--roc-ov-gap:8px;--roc-ov-pad:10px;}.roc-ov-whole{display:flex!important;flex-wrap:wrap;justify-content:center;align-content:center;}.roc-ov-pm .roc-ov-whole{align-content:flex-start;}"
  +".roc-ov-whole .roc-ovt{flex:none;aspect-ratio:auto!important;display:flex;flex-direction:column;}.roc-ov-whole .roc-ovt-ph{position:relative;inset:auto;flex:none;height:var(--roc-ovt-h,120px);border-radius:0;}"
  +".roc-ov-whole .roc-ovt-info{display:grid;grid-template-columns:auto auto;grid-auto-flow:row;align-items:center;gap:0 8px;flex-wrap:nowrap;font-size:13px;line-height:1.3;}.roc-ov-whole .roc-ovt-info>*{background:none;padding:0;grid-column:2;}.roc-ov-whole .roc-ovt-info>:first-child{grid-column:1;grid-row:1/span 3;font-size:23px;line-height:1.2;}"
  +".roc-ovt-tgt{color:var(--roc-active-c);white-space:nowrap;}.roc-ovt-tgt:empty{display:none;}.roc-ov-whole .roc-ovt-info>:nth-child(2):last-child{grid-row:1/span 3;}"
  // labels over the photo
  +".roc-ov-whole:not(.roc-ov-under) .roc-ovt-info:not(:empty){background:var(--roc-chip-bg-c,rgba(8,10,14,.72));padding:2px 9px 3px;border-radius:10px;}.roc-ov-whole:not(.roc-ov-under) .roc-ovt-name{font-size:16px;}"
  +".roc-ov-pm .roc-ov-whole:not(.roc-ov-under) .roc-ovt-info>:not(:first-child){display:none;}.roc-ov-pm .roc-ov-whole:not(.roc-ov-under) .roc-ovt-info>:first-child{font-size:18px;}.roc-ov-pm .roc-ov-whole:not(.roc-ov-under) .roc-ovt-name{font-size:14px;}.roc-ov-pm .roc-ov-whole:not(.roc-ov-under) .roc-ovc{--roc-ovc:40px;}"
  // labels under it: one line (wide) or two (narrow)
  +".roc-ovt-bar{position:relative;box-sizing:border-box;height:var(--roc-ov-bar,52px);padding:0 6px 0 12px;display:flex;align-items:center;gap:10px;min-width:0;}.roc-ovt-bar .roc-ovt-name{background:none;padding:0;font-size:16px;}"
  +".roc-ovt-bar .roc-ovt-info{flex:1 1 auto;justify-content:start;}.roc-ovt-bar .roc-ovt-chips{position:static;flex:none;gap:8px;}.roc-ovt-bar .roc-ovc{--roc-ovc:42px;background:rgba(255,255,255,.09);border-color:transparent;backdrop-filter:none;-webkit-backdrop-filter:none;}.roc-ovt-bar .roc-ovc.on{background:var(--roc-active-c);}"
  +".roc-ovt-bar{container-type:inline-size;}@container (max-width:356px){.roc-ov-under:not(.roc-ov-two) .roc-ovt:not(.roc-ov-two) .roc-ovt-info{gap:0 6px;font-size:12px;}.roc-ov-under:not(.roc-ov-two) .roc-ovt:not(.roc-ov-two) .roc-ovt-info>:first-child{font-size:20px;}.roc-ov-under:not(.roc-ov-two) .roc-ovt:not(.roc-ov-two) .roc-ovt-chips{gap:5px;}.roc-ov-under:not(.roc-ov-two) .roc-ovt:not(.roc-ov-two) .roc-ovc{--roc-ovc:40px;}}"
  +".roc-ov-two .roc-ovt-bar{flex-wrap:wrap;align-content:space-between;gap:0 4px;padding:5px 6px 6px 10px;}.roc-ov-two .roc-ovt-bar .roc-ovt-name{flex:1 1 0;font-size:14.5px;letter-spacing:-.2px;}.roc-ov-two .roc-ovt-info{column-gap:6px;}.roc-ov-two .roc-ovt-bar .roc-ovt-info{flex:0 1 auto;}.roc-ov-two .roc-ovt-bar .roc-ovt-info>:first-child{font-size:20px;}.roc-ov-two .roc-ovt-bar .roc-ovt-info>*{font-size:11px;line-height:1.15;}"
  +".roc-ov-two .roc-ovt-bar .roc-ovt-chips{flex:1 1 100%;margin-left:-4px;}.roc-ov-two .roc-ovt-bar .roc-ovc{flex:1 1 0;width:auto;height:calc(var(--roc-ov-bar) - 36px);max-height:48px;border-radius:24px;}"
  // the column
  +".roc-ov-left.roc-ov2{overflow:hidden;}.roc-ovx{position:relative;flex:1 1 0!important;min-height:64px;border-radius:14px!important;overflow:hidden;background:#2a313c;color:#fff;cursor:pointer;container-type:size;outline:none;-webkit-tap-highlight-color:transparent;}.roc-ovx room-weather-window{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;border-radius:0;}"
  +".roc-ovx .x-in{position:absolute;inset:0;padding:16px 18px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;gap:8px;text-shadow:0 1px 4px rgba(0,0,0,.65);background:rgba(10,14,20,.22);}.roc-ovx .x-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;}.roc-ovx .x-hd b{font-size:50px;line-height:1;font-weight:600;letter-spacing:-1px;white-space:nowrap;font-variant-numeric:tabular-nums;}.roc-ovx .x-hd span{font-size:15px;line-height:1.45;text-align:right;}"
  +".roc-ovx .x-fc{display:flex;justify-content:space-between;gap:8px;font-size:14px;line-height:1.45;}.roc-ovx .x-fc b{font-size:17px;font-weight:600;}.roc-ovx .x-fc i{font-style:normal;opacity:.82;}"
  +"@container (max-height:150px){.roc-ovx .x-fc{display:none;}.roc-ovx .x-in{justify-content:center;padding:6px 16px;}.roc-ovx .x-hd{align-items:center;}.roc-ovx .x-hd b{font-size:40px;}}@container (max-height:90px){.roc-ovx .x-hd b{font-size:32px;}.roc-ovx .x-hd span{font-size:14px;line-height:1.3;}}"
  +".roc-ov-pm .roc-ovx{flex:0 0 84px!important;}.roc-ovx.min{flex:0 0 58px!important;}.roc-ov-pm .roc-ovx.min{display:none;}.roc-ovx:focus-visible,.roc-ovs-r:focus-visible{box-shadow:inset 0 0 0 2px var(--primary-color,#03a9f4);}"
  +".roc-ovs{flex:0 1 auto!important;min-height:0;overflow-y:auto!important;scrollbar-width:none;background:var(--roc-surface-c);border-radius:14px!important;}.roc-ovs::-webkit-scrollbar{display:none;}.roc-ovs-r{width:100%;min-height:58px;border:0;border-top:1px solid rgba(255,255,255,.07);background:none;color:var(--roc-text-c);font:inherit;padding:6px 16px;box-sizing:border-box;display:flex;align-items:center;gap:14px;text-align:left;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent;position:relative;}.roc-ovs-r[hidden]{display:none;}.roc-ovs-r.first{border-top-color:transparent;}"
  +".roc-ovs-r>*{flex:none;}.roc-ovs-r .s{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:1px;pointer-events:none;}.roc-ovs-r b{font-size:16px;line-height:1.3;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.roc-ovs-r .s span{font-size:14px;line-height:1.35;color:var(--roc-text-2-c);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.roc-ovs-r .s span:empty{display:none;}"
  +".roc-ov-pm .roc-ovs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;background:none;border-radius:0!important;overflow:visible!important;}.roc-ov-pm .roc-ovs-r{border:0;border-radius:14px;background:var(--roc-surface-c);padding:6px 12px;gap:10px;}.roc-ov-pm .roc-ovs-r b{font-size:15px;}.roc-ov-pm .roc-ovs-r .s span{font-size:13px;}"
  // 8.7.0: a phone's row with a picture, and the line above it
  +".roc-ov-pm .roc-ovs-r.wp{grid-column:1/-1;overflow:hidden;}.roc-ovs-r.wp .pic{position:absolute;top:0;right:0;bottom:0;width:54%;overflow:hidden;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 26%);mask-image:linear-gradient(90deg,transparent,#000 26%);}.roc-ovs-r.wp .s{margin-right:44%;text-shadow:0 1px 3px rgba(0,0,0,.8);}.roc-ovs-r.wp>:not(.pic){position:relative;}"
  +".roc-ovpair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,38%);gap:8px;border-radius:0!important;overflow:visible!important;}.roc-ovpair.one{grid-template-columns:minmax(0,1fr);}.roc-ov-pm .roc-ovpair .roc-ovx{height:58px;min-height:58px;display:block;}.roc-ovpair:not(.one) .roc-ovx .x-in{padding:6px 12px!important;}.roc-ovpair:not(.one) .roc-ovx .x-hd b{font-size:28px!important;}.roc-ovpair:not(.one) .roc-ovx .x-hd span{font-size:13px!important;}.roc-ovx .hu{font-style:normal;white-space:nowrap;margin-left:3px;--mdc-icon-size:14px;}.roc-ovx .hu ha-icon{display:inline-flex;width:14px;height:14px;vertical-align:-2px;}"
  +".roc-nst.ovp{height:58px;border-radius:14px;padding:6px 8px 6px 10px;container-type:normal;}.roc-nst.ovp .it{gap:7px;}.roc-nst.ovp .s{min-width:0;}.roc-nst.ovp b{font-size:15px;letter-spacing:-.2px;}.roc-nst.ovp .s span{font-size:13px;}.roc-nst.ovp .n{position:absolute;right:7px;bottom:7px;font-size:12px;line-height:20px;min-width:20px;padding:0 5px;border-radius:10px;}.roc-nst.ovp.more .s span{padding-right:26px;}.roc-nst.ovp.more .s.solo b{padding-right:26px;}"
  // launchers with their names
  +".roc-ov-dock.lab{display:grid;grid-template-columns:repeat(var(--roc-dk,5),minmax(max-content,1fr));gap:4px 2px;padding:0 4px;background:var(--roc-surface-c);border-radius:14px!important;}.roc-ov-dock.lab .roc-ov-sep,.roc-ov-dock.lab .ico-ring{display:none!important;}.roc-ov-dock.lab .ico{border-radius:14px!important;padding:0 2px!important;height:64px;flex-direction:column;gap:5px;box-shadow:none;min-width:44px;}.roc-ov-dock.lab .ico::before,.roc-ov-dock.lab .ico::after{display:none;}.roc-ov-dock.lab .ico-badge{top:5px;right:calc(50% - 26px);}.roc-ov-dock.lab .lb{font-size:13px;line-height:1.2;color:var(--roc-text-c);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none;}.roc-ov-side>.roc-ov-dock{overflow:visible!important;}";

// the appliances of a row, and those of them that run (pure)
function rocOvAppls(r){return(Array.isArray(r.entities)?r.entities:[]).map(function(e){return typeof e==='string'?{entity:e}:e;}).filter(function(e){return e&&e.entity;});}
function rocOvRunning(r,S){
  return rocOvAppls(r).filter(function(e){const s=S[e.entity];if(!s)return false;const a=e.active_state!=null?[].concat(e.active_state).map(String):['on','run','running'];return a.indexOf(String(s.state).toLowerCase())>=0||a.indexOf(String(s.state))>=0;});
}
// ----- the rows' words (pure) ----------------------------------------------------------------------
// → {title, text, color, icon, active, tap, short?, tiny?} or null (nothing to say). X: {hass, cAll, lang, now, def, house, fault, avs}
function rocOvRow(r,X){
  const S=X.hass.states,L=X.lang,T=function(k,v){return rocO2T(L,k,v);};
  const st=function(id){return id?S[id]:null;},ok=function(s){return!!s&&s.state!=='unavailable'&&s.state!=='unknown';};
  const nameOf=function(id){return String((S[id]&&S[id].attributes&&S[id].attributes.friendly_name)||id);};
  const WARM='var(--roc-active-c)',BAD='var(--roc-alert-c)',GOOD='#8fd0a5';
  const names=function(l){return l.slice(0,3).join(', ')+(l.length>3?' '+T('more',{n:l.length-3}):'');};
  if(r.type==='heating'){
    const rooms=rocHpRooms(X.cAll,X.def);if(!rooms.length)return null;
    const tap={action:'heating',view:'house'};
    if(X.fault){const x=rocHgText(X.hass,L,X.fault,rooms);return{title:x.title,text:T('since',{t:rocO2Time(L,X.fault.since)}),color:BAD,active:true,tap:tap};}
    const M=rooms.map(function(q){return{n:rocHpName(X.hass,q),m:rocHcModel(S[q.entity])};}),hot=M.filter(function(q){return q.m.on&&(q.m.action==='heating'||q.m.action==='preheating');});
    const low=M.filter(function(q){return q.m.on&&isFinite(q.m.target-q.m.cur);}).sort(function(a,b){return(b.m.target-b.m.cur)-(a.m.target-a.m.cur);})[0];
    const say=function(q,nm){return(nm?q.n+' ':'')+rocO2Deg(L,q.m.cur)+', '+T('target',{t:rocO2Deg(L,q.m.target)});};
    if(M.some(function(q){return q.m.pause&&/central/.test(q.m.reason);}))return{title:T('heat_p'),text:low?say(low,true):'',color:'',active:false,tap:tap,tiny:{title:T('heat_sp')}};
    if(!hot.length){const c0=low&&low.m.target-low.m.cur>0.3;return{title:T('heat_0'),text:c0?say(low,true):T('heat_ok'),color:'',active:false,tap:tap,short:c0?{title:T('heat_0'),text:low.n+' '+rocO2Deg(L,low.m.cur)}:null,tiny:{title:T('heat_s0'),text:c0?low.n+' '+rocO2Deg(L,low.m.cur):(low?rocO2Deg(L,low.m.cur):'')}};}
    const c=low&&hot.indexOf(low)>=0?low:hot[0];
    const ti=hot.length===1?T('heat_1',{r:hot[0].n}):T('heat_n',{n:hot.length});
    return{title:ti,text:say(c,hot.length>1),color:WARM,active:true,tap:tap,short:hot.length>1?{title:ti,text:hot.map(function(q){return q.n;}).join(', ')}:null,
      tiny:hot.length>1?{title:T('heat_sn',{n:hot.length}),text:hot.map(function(q){return q.n;}).join(', ')}:{title:c.n,text:rocHcFmt(L,c.m.cur,1)+' → '+rocO2Deg(L,c.m.target)}};
  }
  if(r.type==='hot_water'){
    const id=r.entity||X.house.water,s=st(id);if(!ok(s))return null;
    const a=s.attributes||{},c=rocHcNum(a.current_temperature!=null?a.current_temperature:s.state),g=rocHcNum(a.temperature),h=st(r.active_entity);
    const on=h?h.state==='on'||h.state==='heating':(a.hvac_action==='heating'||s.state==='heating');
    const rd=st(r.ready),t=ok(rd)?rocO2Time(L,rd.state):'';
    return{title:T(on?'wat_h':'wat',{t:rocO2Deg(L,c,0)}),text:[isFinite(g)?T(on?'wat_t':'wat_g',{t:rocO2Deg(L,g,0),g:rocO2Deg(L,g,0)}):'',on&&t?T('ready',{t:t}):''].filter(Boolean).join(', '),color:on?WARM:'',active:on,tap:{action:'more-info',entity:id},
      short:{title:on&&isFinite(g)&&isFinite(c)?T('s_w',{a:rocHcFmt(L,c,0),b:rocHcFmt(L,g,0)}):T('s_wat',{t:rocO2Deg(L,c,0)}),text:on?(t?T('s_at',{t:t}):T('s_heat')):''}};
  }
  if(r.type==='tariff'){
    const id=r.entity||(X.house.tariff&&X.house.tariff.entity),s=st(id);if(!ok(s))return null;
    const hi=String(s.state)===String(r.high_state!=null?r.high_state:(X.house.tariff?X.house.tariff.high:'on'));
    const n=st(hi?r.high_ends:r.low_ends),t=ok(n)?rocO2Time(L,n.state):'';
    return{title:T(hi?'high':'low'),text:t?T('until',{t:t}):'',color:hi?BAD:GOOD,active:hi,tap:{action:'more-info',entity:id},short:{title:T(hi?'s_high':'s_low'),text:t?T('until',{t:t}):''}};
  }
  if(r.type==='appliances'){
    const l=rocOvAppls(r);if(!l.length)return null;
    const nm=function(e){return e.name||nameOf(e.entity);};
    const run=rocOvRunning(r,S);
    if(!run.length)return{title:T('ap_0'),text:names(l.map(nm)),color:'',active:false,tap:{action:'more-info',entity:l[0].entity}};
    const left=function(e){const m=rocO2Left(S[e.remaining],X.now);return isFinite(m)?rocO2Dur(L,m):'';};
    return{title:run.length===1?T('ap_1',{a:nm(run[0])}):T('ap_n',{n:run.length}),
      text:run.length===1?(left(run[0])?T('left',{t:left(run[0])}):''):run.map(function(e){return nm(e)+(left(e)?' '+left(e):'');}).join(' · '),
      color:WARM,active:true,tap:run[0].tap_action||{action:'more-info',entity:run[0].entity},short:run.length===1?{title:nm(run[0]),text:left(run[0])}:{title:T('s_run',{n:run.length}),text:run.map(nm).join(', ')}};
  }
  if(r.type==='vacuums'){
    const av=Array.isArray(r.entities)&&r.entities.length?[]:X.avs,pl=(Array.isArray(r.entities)&&r.entities.length?r.entities.map(function(e){return typeof e==='string'?e:e.entity;}):(av.length?[]:rocOvVacs(S,X.def))).filter(function(id){return S[id];});
    if(!av.length&&!pl.length)return null;
    const tap=X.def?{action:'cleaning'}:{action:'more-info',entity:pl[0]||av[0]};
    let err='';const run=[];
    av.forEach(function(id){const a=S[id]&&S[id].attributes;if(!a)return;const e=a.vacuum_error||(a.dock_status&&a.dock_status.dock_error);if(e&&!err)err=rocAvName(S[id],id)+(typeof e==='string'?': '+e:'');if(a.in_cleaning)run.push({n:rocAvName(S[id],id),r:a.vacuum_room_name||''});});
    pl.forEach(function(id){const s=S[id].state;if(s==='error'&&!err)err=nameOf(id);if(s==='cleaning'||s==='returning')run.push({n:nameOf(id),r:''});});
    if(err)return{title:T('va_e'),text:err,color:BAD,active:true,tap:tap,short:{title:T('s_err'),text:err}};
    if(run.length)return{title:run.length===1?T('va_1',{v:run[0].n}):T('va_n',{n:run.length}),text:run.map(function(q){return q.r;}).filter(Boolean).join(', '),color:WARM,active:true,tap:tap,short:{title:T('s_cl'),text:run.map(function(q){return q.r||q.n;}).join(', ')}};
    return{title:T('va_0'),text:X.def?T('va_tap'):'',color:'',active:false,tap:tap};
  }
  if(r.type==='battery'){
    const lim=rocHcNum(r.below);const mx=isFinite(lim)?lim:20,ex=(Array.isArray(r.exclude)?r.exclude:[]).map(String);
    const l=(Array.isArray(r.entities)&&r.entities.length?r.entities.map(function(e){return typeof e==='string'?e:e.entity;}):rocOvBatteries(S)).filter(function(id){return ex.indexOf(id)<0&&S[id];})
      .map(function(id){return{id:id,v:id.indexOf('binary_sensor.')===0?(S[id].state==='on'?0:NaN):rocHcNum(S[id].state)};}).filter(function(q){return isFinite(q.v)&&q.v<=mx;}).sort(function(a,b){return a.v-b.v;});
    if(!l.length)return null;
    const short=function(id){return nameOf(id).replace(/\s*[-–]?\s*(battery( level)?|baterie|stav baterie)$/i,'')||nameOf(id);};
    return{title:l.length===1&&l[0].id.indexOf('binary')!==0?T('ba_1',{p:Math.round(l[0].v)+' %'}):T('ba_n',{n:l.length}),text:names(l.map(function(q){return short(q.id);})),color:BAD,active:true,tap:{action:'more-info',entity:l[0].id},short:{title:T('s_bat'),text:l.length===1&&l[0].id.indexOf('binary')!==0?Math.round(l[0].v)+' %':T('s_batn',{n:l.length})}};
  }
  if(r.type==='updates'){
    const ex=(Array.isArray(r.exclude)?r.exclude:[]).map(String),l=Object.keys(S).filter(function(id){return id.indexOf('update.')===0&&S[id].state==='on'&&ex.indexOf(id)<0;});
    if(!l.length)return null;
    return{title:l.length===1?T('up_1'):T('up_n',{n:l.length}),text:names(l.map(function(id){return String((S[id].attributes&&(S[id].attributes.title||S[id].attributes.friendly_name))||id);})),color:'',active:true,tap:l.length===1?{action:'more-info',entity:l[0]}:{action:'navigate',navigation_path:'/config/updates'},short:{title:T('s_up'),text:String(l.length)}};
  }
  const s=st(r.entity);
  if(r.entity&&!s)return null;
  const as=r.active_state,on=!s?true:(as!=null?[].concat(as).map(String).indexOf(String(s.state))>=0:ROC_OV_OFF.indexOf(String(s.state))<0);
  return{title:rocTmpl(r.name)?null:(r.name||(s?nameOf(r.entity):'')),text:rocTmpl(r.text)?null:(r.text!=null?String(r.text):(s?rocFmtState(X.hass,s,{}):'')),color:on&&s?WARM:'',active:on,tap:s?{action:'more-info',entity:r.entity}:null};
}
// the vacuums without AnyVac: the floor plan's, or — without a plan — every vacuum there is
function rocOvVacs(S,def){return def?rocPlainVacs(def):Object.keys(S).filter(function(id){return id.indexOf('vacuum.')===0;});}
function rocOvBatteries(S){return Object.keys(S).filter(function(id){const a=S[id].attributes;return(id.indexOf('sensor.')===0||id.indexOf('binary_sensor.')===0)&&a&&a.device_class==='battery';});}
// what the rows read — a change of any of these repaints the page
function rocOvStatusIds(card,ov){
  const out=[],S=(card._hass&&card._hass.states)||{},cAll=card._config,add=function(x){if(typeof x==='string'&&x&&out.indexOf(x)<0)out.push(x);};
  const w=rocOvWxCfg(ov,card._hass);if(w){add(w.entity);add(w.hum);}
  const rows=rocOvRows(ov);if(!rows.length)return out;
  const def=rocFpCfgAny(cAll,-1),house=rocHgHouse(card);
  rows.forEach(function(r){
    ['entity','active_entity','ready','low_ends','high_ends'].concat(r.chart?['schedule']:[]).forEach(function(k){add(r[k]);});
    (Array.isArray(r.entities)?r.entities:[]).forEach(function(e){if(typeof e==='string')add(e);else if(e){add(e.entity);add(e.remaining);if(r.chart)add(e.progress);}});
    if(r.visible){const c=[r.visible];while(c.length){const x=c.pop();if(Array.isArray(x))x.forEach(function(q){c.push(q);});else if(x&&typeof x==='object'){add(x.entity);if(x.and)c.push(x.and);if(x.or)c.push(x.or);}}}
    if(r.type==='heating'){rocHpRooms(cAll,def).forEach(function(q){add(q.entity);});add(house.mode);}
    else if(r.type==='hot_water')add(house.water);
    else if(r.type==='tariff')add(house.tariff&&house.tariff.entity);
    else if(r.type==='vacuums'){if(!r.entities){rocAvSensors(card,def).forEach(add);rocOvVacs(S,def).forEach(add);}}
    else if(r.type==='battery'){if(!r.entities)rocOvBatteries(S).forEach(add);}
    else if(r.type==='updates')Object.keys(S).forEach(function(id){if(id.indexOf('update.')===0)add(id);});
  });
  return out;
}
// what every row reads for one pass
function rocOvStX(card){
  const hass=card._hass,cAll=card._config,house=rocHgHouse(card),def=rocFpCfgAny(cAll,-1);
  return{hass:hass,cAll:cAll,lang:rocHcLang(hass),now:Date.now(),def:def,house:house,fault:rocHgNow(card,house),avs:rocAvSensors(card,def)};
}
// a row as it is shown now, or null: nothing to say, or hidden (`alert`: the heater's alert is on the page above it)
function rocOvStModel(card,v,X,alert){
  let m=null;try{m=rocOvRow(v.r,X);}catch(e){console.warn('[room-overlay-card] status row:',e);}
  if(!m)return null;
  if(v.r.name||v.r.text!=null)m.short=null; // his own words are not shortened
  if(v.r.name&&!rocTmpl(v.r.name))m.title=v.r.name;
  if(v.r.text!=null&&!rocTmpl(v.r.text))m.text=String(v.r.text);
  if(v.tn!=null)m.title=v.tn;if(v.tt!=null)m.text=v.tt;
  return(!v.r.visible||evalCond(v.r.visible,X.hass.states))&&(v.r.show!=='active'||m.active)&&m.title!==''&&!(X.fault&&v.r.type==='heating'&&alert)?m:null;
}
function rocOvStFill(v,m){
  if(v.r.tap_action===undefined){for(const k in v.tap)delete v.tap[k];Object.assign(v.tap,m.tap||{action:'none'});}
  const k=[m.title,m.text,m.color].join('\u0001');if(k===v.key)return;v.key=k;
  v.b.textContent=m.title==null?'':m.title;v.s.textContent=m.text==null?'':m.text;
  if(v.ic)v.ic.style.color=v.r.color||m.color||'var(--roc-text-2-c)';
}
function rocOvStatusPaint(card){
  const V=card._ovSt;if(!V||!card._hass)return;
  const X=rocOvStX(card);let first=true,moved=false;
  V.forEach(function(v){
    let m=rocOvStModel(card,v,X,!!card._ovWx);const vis=!!m;if(m&&m.short&&v.r.picture!=null&&card._ovPics&&card._ovPics.length)m=Object.assign({},m,m.short); // beside its picture
    if(v.want!==vis||(vis&&v.active!==m.active)){v.want=vis;v.active=vis&&m.active;v.el.hidden=!vis;moved=true;}
    if(!vis){if(v.key!==null){v.key=null;v.fk='';v.el.classList.remove('first');v.b.textContent='';v.s.textContent='';if(v.ic)v.ic.style.color='var(--roc-text-2-c)';}return;}
    v.el.classList.toggle('first',first);first=false;
    if(v.c||(v.pic&&card._profile!=='portrait'))rocScFill(card,v,m,X);else rocOvStFill(v,m);
  });
  const C=V.filter(function(v){return v.c&&v.want;});if(C.length){rocScLoad(card,C.map(function(v){return v.r;}),X);rocScTick(card);} // 8.8.0
  if(moved&&card._profile==='portrait')rocOvLayout(card);else if(moved)rocScRoom(card);
}
// the attributes a row (or the weather) reads, beside the state
function rocOvStAttrs(id){
  return id.indexOf('climate.')===0?['hvac_action','current_temperature','temperature','specific_states']:(id.indexOf('weather.')===0?['temperature','apparent_temperature','wind_speed','cloud_coverage','humidity']:(id.indexOf('water_heater.')===0?['current_temperature','temperature','hvac_action']:(id.indexOf('_map')>0?['in_cleaning','vacuum_room_name','vacuum_error','dock_status','job_progress','rooms']:[id.indexOf('binary_sensor.')===0?'periods_today':'']).filter(Boolean)));
}
function rocOvWxPaint(card){
  const w=card._ovWx;if(!w||!card._hass)return;
  const hass=card._hass,lang=rocHcLang(hass),s=hass.states[w.cfg.entity],a=(s&&s.attributes)||{},T=function(k,v){return rocO2T(lang,k,v);};
  if(w.sky)w.sky.hass=hass;
  const deg=function(v,d){return rocO2Deg(lang,rocHcNum(v),d);};
  const L=[];
  if(s){const nm=(ROC_WX_NAME[lang]||ROC_WX_NAME.en)[s.state];L.push([nm||s.state,a.apparent_temperature!=null?T('feels',{t:deg(a.apparent_temperature,0)}):''].filter(Boolean).join(', '));}
  if(a.wind_speed!=null)L.push(T('wind',{w:rocHcFmt(lang,rocHcNum(a.wind_speed),0)+' '+(a.wind_speed_unit||'')}));
  // 8.8.0: the humidity outside — the weather's own, or a sensor's
  const hu=w.cfg.hum===null?NaN:rocHcNum(w.cfg.hum?hass.states[w.cfg.hum]&&hass.states[w.cfg.hum].state:a.humidity),hp=isFinite(hu)?rocHcFmt(lang,hu,0)+' %':'';
  const land=card._profile!=='portrait',fc=w.fc||[];
  // a phone has no row for the days: tomorrow goes into the second line
  if(w.pair)L.splice(0,9,L.length&&s?((ROC_WX_NAME[lang]||ROC_WX_NAME.en)[s.state]||s.state):'',fc.length?T('today').toLowerCase()+' '+T('to',{a:rocHcFmt(lang,fc[0].lo,0),b:rocHcFmt(lang,fc[0].hi,0)}):(L[1]||'')); // 8.7.0: half a line
  else if(!land&&fc.length)L[1]=(L[1]?L[1]+', ':'')+T('today').toLowerCase()+' '+T('to',{a:rocHcFmt(lang,fc[0].lo,0),b:rocHcFmt(lang,fc[0].hi,0)});
  rocHtml(w.t,rocHcEsc(deg(a.temperature)));if(hp&&!w.pair)L.push(T('hum',{h:hp}));
  rocHtml(w.s,L.map(rocHcEsc).join('<br>')+(hp&&w.pair?' <i class="hu" role="img" aria-label="'+rocHcEsc(T('hum',{h:hp}))+'"><ha-icon icon="mdi:water-percent"></ha-icon>'+rocHcEsc(hp)+'</i>':''));
  if(hp&&w.pair&&w.s.offsetHeight>44){ // a cold day needs more letters than half a line has: "today" goes first, then the humidity
    const h=w.s.innerHTML,td=rocHcEsc(T('today').toLowerCase()+' ');
    w.s.innerHTML=h.replace('<br>'+td,'<br>');if(w.s.offsetHeight>44){w.s.innerHTML=h;const q=w.s.querySelector('.hu');if(q)q.remove();}
  }
  if(w.f)rocHtml(w.f,fc.slice(0,w.cfg.days).map(function(d,i){return'<span>'+rocHcEsc(i===0&&new Date(d.t).toDateString()===new Date().toDateString()?T('today'):rocCap(new Date(d.t).toLocaleDateString(lang,{weekday:'short'})))+'<br><b>'+rocHcEsc(deg(d.hi,0))+'</b> <i>'+rocHcEsc(deg(d.lo,0))+'</i></span>';}).join(''));
}
function rocCap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
// Wires what rocOvWxHtml / rocOvStatusHtml put on the page (once a render).
function rocOvWire2(card,meta){
  const sr=card.shadowRoot;card._ovSt=null;card._ovWx=null;
  if(meta.wx){
    const el=sr.querySelector('[data-ov-wx]');
    if(el){
      const w=card._ovWx={cfg:meta.wx,el:el,t:el.querySelector('[data-wx-t]'),s:el.querySelector('[data-wx-s]'),f:el.querySelector('[data-wx-f]'),sky:el.querySelector('[data-ov-sky]'),pair:!!el.closest('.roc-ovpair:not(.one)'),fc:card._ovFc&&card._ovFc.id===meta.wx.entity?card._ovFc.l:[]};
      if(w.sky)try{w.sky.setConfig({entity:meta.wx.entity});}catch(_){}
      if(meta.wx.tap||meta.wx.hold)card._addZoneListeners(el,meta.wx.tap,meta.wx.hold||null,null,null,meta.wx.entity);
    }
  }
  if(meta.rows&&meta.rows.length){
    card._ovSt=[];
    meta.rows.forEach(function(r,i){
      const el=sr.querySelector('[data-ovs="'+i+'"]');if(!el)return;
      const v={r:r,el:el,b:el.querySelector('b'),s:el.querySelector('.s span'),ic:el.querySelector('ha-icon,.roc-lens-svg'),tap:r.tap_action!==undefined?r.tap_action:{action:'none'},key:'',tn:rocTmpl(r.name)?'':null,tt:rocTmpl(r.text)?'':null};
      rocScWire(v);
      card._addZoneListeners(el,v.tap,r.hold_action||null,r.double_tap_action||null,null,r.entity);
      card._ovSt.push(v);
    });
  }
  if(meta.whole||sr.querySelector('.roc-ov-dock.lab')){
    const lay=function(){rocOvDockFit(card);rocOvLayout(card);rocOvDockFit(card);rocScRoom(card);if(card._ovSt&&card._hass&&card._ovSt.some(function(v){return v.fk;}))rocOvStatusPaint(card);}; // before: a phone's dock takes from the rooms; after: the column's width is known
    lay();
    const root=sr.querySelector('[data-ov-root]');
    if(root&&window.ResizeObserver){let q=0;const ok=rocOvCalm();card._ovRootRo=new ResizeObserver(function(){if(!ok(root.clientWidth+'x'+root.clientHeight,Date.now()))return;cancelAnimationFrame(q);q=requestAnimationFrame(lay);});card._ovRootRo.observe(root);const g=root.querySelector('[data-ov-grid]');if(g)card._ovRootRo.observe(g);}
  }
}
// how the photo of a tile sits in it: the tile's own focus, or — whole photos — exactly on the photo
function rocOvTileFocus(cAll,ri,ov,prof){
  if(rocOvWhole(ov))return rocOvWholeFocus(cAll,ri,prof);
  const r=cAll.rooms&&cAll.rooms[ri];return rocOvFocus(r&&r.overview_tile&&r.overview_tile.focus);
}
function rocOvDrop2(card){
  if(card._ovRootRo){card._ovRootRo.disconnect();card._ovRootRo=null;}
  clearTimeout(card._ovLayT);rocScStop(card);
}
// the target of the room's thermostat (a plan room's climate), '' when it has none or is off
function rocOvClimates(cAll){
  const def=rocFpCfgAny(cAll,-1),out={};
  (def&&Array.isArray(def.rooms)?def.rooms:[]).forEach(function(r){if(r&&r.climate&&r.room!=null)out[String(r.room)]=String(r.climate);});
  return out;
}
// ----- Shared actions and the return to the overview (v8.5.0) ------------------------------------
// actions: a list on the card — [{id, name, do: <an action>}]. Any action of the card may say
// {action: shared, id: …} instead of repeating a popup in five places. Resolved when it runs.
function rocSharedAct(cfg,id){
  const l=cfg&&Array.isArray(cfg.actions)?cfg.actions:[],k=String(id==null?'':id);
  const d=l.find(function(x){return x&&typeof x==='object'&&String(x.id)===k;});
  return d&&d.do&&typeof d.do==='object'&&!Array.isArray(d.do)?d.do:null;
}
// What an action is right now: conditions decided, shared ones looked up (a ring of them ends).
// `confirmation` written at the place wins over the shared one's.
function rocActNow(cfg,a,states){
  let conf;
  for(let i=0;i<10&&a&&typeof a==='object';i++){
    if('condition'in a)a=evalCond(a.condition,states)?a.then:(a.else??{action:'none'});
    else if(a.action==='shared'){
      if(conf===undefined&&a.confirmation!==undefined)conf=a.confirmation;
      const d=rocSharedAct(cfg,a.id);
      if(!d){console.warn('[room-overlay-card] shared action "'+a.id+'" is not in actions:');return{action:'none'};}
      a=d;
    }else return conf===undefined?a:Object.assign({},a,{confirmation:conf});
  }
  return a&&typeof a==='object'?{action:'none'}:a;
}

// ---- idle_return: seconds without a touch, a key or the pointer → back to the overview -----------
// (idle_room: another room). One set of listeners for the page, a timer a card; nothing runs
// while the option is off.
let ROC_ACTIVE_T=0,ROC_ACTIVE_ON=false;
function rocIdleListen(){
  if(ROC_ACTIVE_ON)return;ROC_ACTIVE_ON=true;ROC_ACTIVE_T=Date.now();
  const f=function(e){if(e.isTrusted!==false||e._rocTest)ROC_ACTIVE_T=Date.now();};
  ['pointerdown','pointermove','touchstart','touchmove','wheel','keydown'].forEach(function(n){window.addEventListener(n,f,{capture:true,passive:true});});
}
// the seconds that count for this card now; 0 = off
function rocIdleSecs(card){
  const c=card._config;
  if(!c||c.idle_return===undefined||c._roc_mini||c._roc_studio||c._roc_preview||c.test_mode||card._haEdit||!Array.isArray(c.rooms)||c.rooms.length<2)return 0;
  if(c.room_entity&&(c.follow_mode||'always')==='always')return 0; // the presence decides the room
  // a profile without a value of its own is off (a phone beside {landscape: 300})
  const v=c.idle_return,n=parseFloat(v&&typeof v==='object'?v[card._profile]:v);
  return n>0?Math.max(10,n):0;
}
function rocIdleRoom(c){
  if(c.idle_room!=null&&c.idle_room!==''){const i=roomMatch(c,c.idle_room);if(i>=0)return i;}
  return Math.max(0,c.rooms.findIndex(function(r){return r&&r.overview;}));
}
function rocIdleStop(card){
  clearTimeout(card._idleT);card._idleT=null;
  if(card._idleVis){document.removeEventListener('visibilitychange',card._idleVis);card._idleVis=null;}
}
function rocIdleSync(card){
  const s=card.isConnected?rocIdleSecs(card):0;
  if(!s){if(card._idleT||card._idleVis)rocIdleStop(card);return;}
  rocIdleListen();
  if(!card._idleVis){
    // a tablet whose screen was off: the timers slept, so it goes back the moment it wakes
    card._idleVis=function(){if(document.visibilityState==='visible')rocIdleTick(card);};
    document.addEventListener('visibilitychange',card._idleVis);
  }
  if(!card._idleT)rocIdleArm(card,s);
}
function rocIdleArm(card,s){
  clearTimeout(card._idleT);
  const left=ROC_ACTIVE_T+s*1000-Date.now();
  card._idleT=setTimeout(function(){rocIdleTick(card);},left>0?left+50:s*1000);
}
function rocIdleTick(card){
  const s=card.isConnected?rocIdleSecs(card):0;
  if(!s){rocIdleStop(card);return;}
  if(Date.now()-ROC_ACTIVE_T>=s*1000&&document.visibilityState!=='hidden'&&!RoomOverlayCard._rocStudioOpen)rocIdleGo(card);
  rocIdleArm(card,s);
}
function rocIdleGo(card){
  const i=rocIdleRoom(card._config);
  if(card._confirmDone)card._confirmDone(false);
  if(i!==card._roomIdx){card._switchRoom(i,i>card._roomIdx?1:-1,false);return;} // closes the panels too
  if(card._sectionOpen)card._closeSection();
  if(card._heat)rocHcClose(card);
  if(card._hp)rocHpClose(card);
  if(card._lc)rocLcClose(card);if(card._xp)rocXpClose(card);
  if(card._hs)rocHsClose(card);if(card._ad)rocAdClose(card);
}

// ----- Leaving for another page (v8.5.2) ---------------------------------------------------------
// Home Assistant's back arrow goes back only from an entry that says where it came from (`from` in the
// history state, common/navigate.ts); without it a subview's arrow leads to the first view of its own
// dashboard. Replacing an entry keeps what it said, as Home Assistant does.
function rocNavState(replace){
  const h=history.state;
  if(!replace)return{from:location.pathname+location.search+location.hash};
  const o={};if(h&&h.root)o.root=true;if(h&&h.from!==undefined)o.from=h.from;
  return Object.keys(o).length?o:null;
}
// ----- Floor plan page (v6.47.0, V7_PLAN.md §6) ------------------------------------------------
// One room in `rooms:` can be a floor plan page: a `floorplan:` block draws the home as a vector
// plan (rooms, walls, doors) with each room's lights, floor heating, temperature and humidity, in
// one of seven themes. Same page model as the overview (D6): it hides the photo stage and the
// nav strip, taps open rooms with the zoom transition. The renderer is a third file,
// room-overlay-card-floorplan.js, loaded the first time a floor plan page is shown — nothing here
// runs for a config without a `floorplan:` room.
function rocFpCfg(cAll,idx){
  const r=cAll&&Array.isArray(cAll.rooms)?cAll.rooms[idx]:null;
  if(!r||!r.floorplan||r.overview)return null; // a room that is both: the overview wins
  return typeof r.floorplan==='object'?r.floorplan:{};
}
// 7.9.0: the plan a panel works with — this floor plan page, else the card's first one, so the
// cleaning and lights panels (and the house panel's rooms) also open from the overview dock.
function rocFpCfgAny(cAll,idx){
  const d=rocFpCfg(cAll,idx);if(d)return d;
  const r=cAll&&Array.isArray(cAll.rooms)?cAll.rooms.find(function(x){return x&&x.floorplan&&!x.overview;}):null;
  return r?(typeof r.floorplan==='object'?r.floorplan:{}):null;
}
function rocFpAny(cAll){
  return!!(cAll&&Array.isArray(cAll.rooms)&&cAll.rooms.some(function(r){return r&&r.floorplan&&!r.overview;}));
}
// the layout of a plan page that keeps the room strip, or null: it takes the whole card (8.6.1)
function rocFpStripDef(cAll,def,profile){
  return def&&def.strip!==false&&cAll.rooms.length>1&&(cAll.nav||{}).style!=='none'?rocPageDef(rocProfileDef(cAll,profile)):null;
}
const ROC_FP_FILE='room-overlay-card-floorplan.js';
let rocFpLoading=null;
function rocLoadFloorplan(){
  const C=customElements.get('room-overlay-card');
  if(C&&C._rocFloorplan)return Promise.resolve(C._rocFloorplan);
  if(rocFpLoading)return rocFpLoading;
  const url=rocAssetUrl(ROC_FP_FILE);
  if(!url)return Promise.reject(new Error('Floor plan: could not find the URL room-overlay-card.js was loaded from'));
  rocFpLoading=import(url).then(function(){
    const F=C&&C._rocFloorplan;
    if(!F)throw new Error('Floor plan: '+ROC_FP_FILE+' loaded but did not register');
    if(F.version!==ROC_VERSION)console.warn('[room-overlay-card] floorplan v'+F.version+' with card v'+ROC_VERSION+' — reload the page (browser cache)');
    return F;
  },function(e){
    rocFpLoading=null;
    console.warn('[room-overlay-card] floorplan import failed:',url,e);
    throw new Error('Floor plan file '+ROC_FP_FILE+' not found — it must sit next to room-overlay-card.js');
  });
  return rocFpLoading;
}
const ROC_FP_CSS='.roc-fp{position:absolute;inset:0;overflow:hidden;z-index:1;}.roc-fp-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;text-align:center;color:var(--roc-text-2-c);font-size:13px;line-height:1.5;}';
// ----- The state of the home in the room strip (v8.6.0) ------------------------------------------
// nav.status: true | {main: tariff} — one tile at the end of the strip. It says the main row of the overview's
// status (overview.status.rows: the tariff, unless `main` names another type) and how many other rows have
// something to say; a tap opens all of them in a side panel. The rows are the overview's own: written once.
// The overview's thumbnail shows its weather (overview.weather) instead of an icon.
const ROC_NS='__status',ROC_NS_MORE=3,ROC_NS_W=190; // a wide strip shows up to three rows more, 190 px each
// → {rows, main} or null: off, no overview with rows, or a mini / a ghost (pure)
// `any`: without nav.status too — the tile on a phone's overview (rocOvPairHtml)
function rocNsCfg(cAll,any){
  const n=cAll&&cAll.nav&&cAll.nav.status;
  if(!(n||any)||!cAll||cAll._roc_mini||cAll._roc_ghost||!Array.isArray(cAll.rooms))return null;
  const i=cAll.rooms.findIndex(function(r,k){return rocOvRows(rocOvCfg(cAll,k)).length>0;});
  if(i<0)return null;
  const rows=rocOvRows(rocOvCfg(cAll,i)),want=typeof n==='object'&&n.main?String(n.main):'tariff';
  let m=rows.findIndex(function(r){return r.type===want||(r.entity&&String(r.entity)===want);});
  if(m<0)m=0;
  return{room:i,rows:rows,main:m};
}
// the overview's thumbnail as a sky: its weather, unless it has a picture of its own
function rocNsSky(r,hass){
  const o=r&&r.overview;
  return o&&typeof o==='object'&&!o.background?rocOvWxCfg(o,hass):null;
}
function rocNsSkyHtml(r){
  return'<room-weather-window data-nav-sky style="position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;border-radius:0;pointer-events:none;"></room-weather-window>'
    +'<div class="roc-nsky"><span class="roc-navchip" data-nav-skyt></span><span class="roc-navchip"><ha-icon icon="'+escA(r.icon||'mdi:view-dashboard')+'"></ha-icon></span></div>';
}
function rocNsHtml(size,wide){ // wide: two cells of a phone's grid — both lines fit
  const it='<span class="it"><span class="ic"></span><span class="s"><b></b><span></span></span></span>';
  return'<div class="roc-nst'+(wide?' w2':'')+'" data-nav-status role="button" tabindex="0" style="'+escA(size)+'">'+it.repeat(1+ROC_NS_MORE)+'<i class="n"></i></div>';
}
// the panel among the card's sections: same frame, same way to close, full screen on a phone
function rocNsSection(cAll,hass){
  const lang=rocHcLang(hass);
  return{def:{id:ROC_NS,title:rocO2T(lang,'ns'),icon:'mdi:home-heart',columns:1,_status:true},tiles:[]};
}
function rocNsPanelHtml(cAll){const R=rocNsCfg(cAll,true).rows;return rocOvStatusHtml(R,rocOvPics(cAll,R),true).replace('data-ov-st','data-nv-st').replace(/data-ovs=/g,'data-nvs=').replace(/data-ovs-pic=/g,'data-nvs-pic=');} // 8.8.0: with the pictures and the charts
const ROC_NS_CSS=".roc-nst{position:relative;display:flex;align-items:center;gap:12px;box-sizing:border-box;padding:0 14px;min-width:0;border-radius:6px;background:var(--roc-surface-c);color:var(--roc-text-c);cursor:pointer;outline:none;overflow:hidden;container-type:inline-size;-webkit-tap-highlight-color:transparent;}.roc-nst[hidden]{display:none;}.roc-nst:focus-visible{box-shadow:inset 0 0 0 2px var(--primary-color,#03a9f4);}"
  +".roc-nst .it{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:12px;}.roc-nst .it[hidden]{display:none;}.roc-nst .it+.it{border-left:1px solid var(--roc-border-c);padding-left:14px;}.roc-nst .ic{flex:none;display:flex;--mdc-icon-size:26px;}.roc-nst .s{flex:1 1 0;min-width:0;display:flex;flex-direction:column;}.roc-nst b{font-size:16px;line-height:1.3;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.roc-nst .s span{font-size:14px;line-height:1.35;color:var(--roc-text-2-c);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.roc-nst .s span:empty{display:none;}"
  +".roc-nst .n{flex:none;font-style:normal;font-size:15px;font-weight:600;line-height:28px;min-width:28px;padding:0 9px;box-sizing:border-box;text-align:center;border-radius:14px;background:rgba(255,255,255,.12);font-variant-numeric:tabular-nums;}.roc-nst .n:empty{display:none;}.roc-nst .n.bad{background:var(--roc-alert-c);color:#1c0503;}"
  // a cell of the phone's grid: the icon says which tariff, the second line until when
  +"@container (max-width:230px){.roc-nst.w2 .it{gap:7px;}.roc-nst.w2 .ic{--mdc-icon-size:22px;}.roc-nst.w2 b{font-size:13.5px;letter-spacing:-.2px;}.roc-nst.w2 .s span{font-size:12.5px;}.roc-nst.w2 .n{font-size:12px;line-height:20px;min-width:20px;padding:0 5px;border-radius:10px;margin-right:-6px;}}"
  +"@container (max-width:150px){.roc-nst:not(.w2) .ic{position:absolute;left:8px;top:6px;--mdc-icon-size:20px;}.roc-nst:not(.w2) .n{position:absolute;right:6px;top:5px;font-size:12px;line-height:20px;min-width:20px;padding:0 6px;border-radius:10px;}.roc-nst:not(.w2) .s{position:absolute;left:8px;right:6px;bottom:4px;}.roc-nst:not(.w2) b{display:none;}.roc-nst:not(.w2) .s.solo b{display:block;font-size:12px;}.roc-nst:not(.w2) .s span{font-size:12px;color:var(--roc-text-c);}}"
  +".roc-nsky{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;padding:3px 5px;pointer-events:none;font-weight:600;font-size:11px;line-height:1.35;font-variant-numeric:tabular-nums;color:var(--roc-text-c);}.roc-nsky .roc-navchip:last-child{display:flex;padding:2px 4px;--mdc-icon-size:14px;}.roc-nsky ha-icon{color:inherit;}.roc-thumb-ov .roc-nsky ha-icon{--mdc-icon-size:14px;}"
  +"[data-section-panel='"+ROC_NS+"'] .roc-ovs{flex:none!important;overflow:visible!important;}";

// Once a render: the strip may be the one kept from the last room, the panel is always new.
function rocNsWire(card){
  const sr=card.shadowRoot,cAll=card._config,c=rocNsCfg(cAll,card._ovPair),old=card._navStV;card._navStV=null;card._navStEl=null;
  const sky=sr.querySelector('[data-nav-sky]');card._navSky=null;
  if(sky){
    const r=cAll.rooms.find(function(x){return rocNsSky(x,card._hass);}),w=r&&rocNsSky(r,card._hass);
    if(w){card._navSky={id:w.entity,el:sky,t:sr.querySelector('[data-nav-skyt]')};if(!sky._rocW){sky._rocW=1;try{sky.setConfig({entity:w.entity});}catch(_){}}}
  }
  const el=c&&sr.querySelector('[data-nav-status]');if(!el)return;
  card._navStEl=el;card._navStMain=c.main;
  if(!el._rocW){
    el._rocW=1;
    card._addZoneListeners(el,{action:'open-section',section:ROC_NS},c.rows[c.main].hold_action||null,null,null,c.rows[c.main].entity);
    if(window.ResizeObserver){el._rocRo=new ResizeObserver(function(E){const x=Math.round(E[E.length-1].contentRect.width);if(x!==el._rocWd){el._rocWd=x;requestAnimationFrame(function(){if(el.isConnected)rocNsPaint(card);});}});el._rocRo.observe(el);}
    el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}});
  }
  card._navStV=c.rows.map(function(r,i){
    const p=sr.querySelector('[data-nvs="'+i+'"]'),o=old&&old[i]&&old[i].r===r?old[i]:null;
    // a templated name / text keeps its last value over a room switch: the number must not blink
    const v={r:r,el:p,b:p&&p.querySelector('b'),s:p&&p.querySelector('.s span'),ic:p&&p.querySelector('ha-icon,.roc-lens-svg'),tap:r.tap_action!==undefined?r.tap_action:{action:'none'},key:'',tn:rocTmpl(r.name)?(o?o.tn:''):null,tt:rocTmpl(r.text)?(o?o.tt:''):null};
    if(p){
      rocScWire(v);
      card._addZoneListeners(p,v.tap,r.hold_action||null,r.double_tap_action||null,null,r.entity);
      // an action that shows something of the card's own (the heating, the cleaning) takes the panel's place
      p.addEventListener('click',function(){setTimeout(function(){if(card._sectionOpen===ROC_NS&&(card._hp||card._lc||card._xp||card._heat))card._closeSection();},0);});
    }
    return v;
  });
}
function rocNsIds(card){
  const c=card._navStEl&&rocNsCfg(card._config,card._ovPair),out=c?rocOvStatusIds(card,{status:{rows:c.rows}}):[];
  if(c){const h=rocHpHouse(card._hass,card._config);[h.boiler,h.relay].forEach(function(x){if(x&&out.indexOf(x)<0)out.push(x);});}
  if(card._navSky&&out.indexOf(card._navSky.id)<0)out.push(card._navSky.id);
  return out;
}
function rocNsPaint(card){
  const hass=card._hass;if(!hass)return;
  const k=card._navSky;
  if(k){k.el.hass=hass;const s=hass.states[k.id],t=s?rocO2Deg(rocHcLang(hass),rocHcNum(s.attributes&&s.attributes.temperature)):'—';if(k.t&&k.t.textContent!==t)k.t.textContent=t;}
  const V=card._navStV,el=card._navStEl;if(!V||!el)return;
  const X=rocOvStX(card),open=card._sectionOpen===ROC_NS;let first=true;
  V.forEach(function(v){
    const m=v.m=rocOvStModel(card,v,X,false);
    if(v.el){if(v.el.hidden!==!m)v.el.hidden=!m;if(m){v.el.classList.toggle('first',first);first=false;if(open&&(v.c||v.pic))rocScFill(card,v,m,X);else{v.fk='';rocOvStFill(v,m);}}}
  });
  if(open){const C=V.filter(function(v){return v.c&&v.m;});if(C.length){rocScLoad(card,C.map(function(v){return v.r;}),X);rocScTick(card);}} // 8.8.0: charts only while somebody looks
  // the main row; a heater that is called and does not heat goes before it
  const BAD='var(--roc-alert-c)',pair=el.classList.contains('ovp'),off=function(j){return pair&&(card._ovPics||[]).indexOf(j)>=0;}; // 8.7.0: a row with a picture has its own tile
  let i=X.fault&&!pair?V.findIndex(function(v){return v.m&&v.r.type==='heating';}):-1;
  // beside the weather: what needs somebody, else what is going on, in the order of the rows
  if(pair){i=V.findIndex(function(v,j){return v.m&&v.m.active&&v.m.color===BAD&&!off(j);});if(i<0)i=V.findIndex(function(v,j){return v.m&&v.m.active&&!off(j);});}
  if(i<0&&!off(card._navStMain))i=card._navStMain;
  if(!V[i]||!V[i].m)i=V.findIndex(function(v,j){return v.m&&v.m.active&&!off(j);});
  if(i<0)i=V.findIndex(function(v,j){return!!v.m&&!off(j);});
  el.hidden=i<0;if(i<0)return;
  const rest=V.filter(function(v,j){return j!==i&&!off(j)&&v.m&&v.m.active;}),say=function(v){return pair&&v.m.short||v.m;};
  rest.sort(function(a,b){return(b.m.color===BAD)-(a.m.color===BAD)||V.indexOf(a)-V.indexOf(b);}); // what needs somebody first
  // a wide strip has room for more than the number: as many rows as fit, the number for the others
  const fit=Math.max(0,Math.min(ROC_NS_MORE,Math.floor(((el._rocWd||0)-ROC_NS_W-50)/ROC_NS_W))),L=[V[i]].concat(rest.slice(0,fit)),left=rest.slice(fit),bad=left.some(function(v){return v.m.color===BAD;});
  const ic=function(v){return v.r.icon||ROC_ST_ICON[v.r.type];};
  const key=L.map(function(v){return[say(v).title,say(v).text,v.r.color||v.m.color,ic(v)].join('\u0001');}).join('\u0002')+'\u0002'+left.length+bad;
  if(el._rocK===key)return;el._rocK=key;
  el.querySelectorAll('.it').forEach(function(e,j){
    const v=L[j];e.hidden=!v;if(!v)return;
    const h=e.querySelector('.ic');rocHtml(h,rocLensIconHtml('nst'+j,ic(v),'26px'));if(h.firstElementChild)h.firstElementChild.style.color=v.r.color||v.m.color||'var(--roc-text-2-c)';
    e.querySelector('b').textContent=say(v).title||'';e.querySelector('.s span').textContent=say(v).text||'';e.querySelector('.s').classList.toggle('solo',!say(v).text);
  });
  const n=el.querySelector('.n');n.textContent=left.length?'+'+left.length:'';n.classList.toggle('bad',bad);el.classList.toggle('more',left.length>0);
  el.setAttribute('aria-label',L.map(function(v){return[v.m.title,v.m.text].filter(Boolean).join(', ');}).concat(left.length?['+'+left.length]:[]).join('; '));
}
// ---- Heating controller (7.2.0, HEATING_PLAN.md) -----------------------------------------------
// One room's thermostat in degrees: status, target with − / +, quick temperatures, a ruler, how
// long the change holds, a 24 h chart. Opened by the `heating` action ({action: heating, entity:
// climate.x}) from anything with a tap_action; works with any climate, and uses Versatile
// Thermostat's extras when they are there (power, pause reason, temperature slope, timed preset).
// A time-limited temperature is VTherm's timed preset: the °C goes into the thermostat's boost
// preset (its number entity) and set_timed_preset runs it; VTherm restores the previous target.
// Settings: `heating:` at the card's top level (quick, step, range, durations, evening, morning,
// rooms: [{climate, name, quick, step, range}]).
const ROC_HC_STR={
  en:{close:'Close',target:'target',heat:'Heating',heat_pw:'Heating · {pw} %',eta:'target in ~{t}',hold:'Holding {t}',wait:'Not heating now',
    pause:'Paused',pause_central:'Paused by the central mode',pause_window:'Paused — window open',off:'Off',na:'Unavailable',safety:'Sensor silent — running at {pw} %',
    always:'Keep',h2:'For 2 h',evening:'Until {t}',morning:'Until morning',timed:'Temporarily until {t}',cancel:'Cancel',turn_off:'Turn off',turn_on:'Turn on',more:'Details',more_ad:'Log & check',
    ago:'24 h ago',now:'now',lg_t:'temperature',lg_g:'target',lg_p:'heating power',lg_z:'paused',lg_s:'safety mode',quick:'Quick temperatures',ruler:'Target temperature',dur:'How long',min:'{n} min',hr:'{h} h {m} min',hr0:'{h} h'},
  cs:{close:'Zavřít',target:'cíl',heat:'Topí',heat_pw:'Topí · {pw} %',eta:'cíl za ~{t}',hold:'Drží {t}',wait:'Teď netopí',
    pause:'Pozastaveno',pause_central:'Pozastaveno centrálním režimem',pause_window:'Pozastaveno – otevřené okno',off:'Vypnuto',na:'Nedostupné',safety:'Čidlo mlčí – nouzový chod {pw} %',
    always:'Trvale',h2:'Na 2 h',evening:'Do {t}',morning:'Do rána',timed:'Dočasně do {t}',cancel:'Zrušit',turn_off:'Vypnout',turn_on:'Zapnout',more:'Podrobnosti',more_ad:'Záznam a kontrola',
    ago:'před 24 h',now:'teď',lg_t:'teplota',lg_g:'cíl',lg_p:'výkon topení',lg_z:'pauza',lg_s:'nouzový režim',quick:'Rychlé teploty',ruler:'Cílová teplota',dur:'Jak dlouho',min:'{n} min',hr:'{h} h {m} min',hr0:'{h} h'},
};
// `language:` of the card (8.4.0) wins over the user's Home Assistant language; set with every hass, like the time format
let ROC_LANG='';
function rocHcLang(h){return ROC_LANG||String((h&&((h.locale&&h.locale.language)||h.language))||'en').split('-')[0];}
function rocHcT(lang,k,v){const t=ROC_HC_STR[lang]||ROC_HC_STR.en;let s=t[k]!=null?t[k]:ROC_HC_STR.en[k];if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
function rocHcNum(v){const n=typeof v==='number'?v:parseFloat(v);return isFinite(n)?n:NaN;}
function rocHcFmt(lang,v,d){return isFinite(v)?v.toLocaleString(lang,{minimumFractionDigits:d==null?1:d,maximumFractionDigits:d==null?1:d}):'—';}
// The settings for one thermostat: its room entry over the card's heating defaults.
function rocHcCfg(cAll,entity){
  const H=cAll&&cAll.heating&&typeof cAll.heating==='object'?cAll.heating:{};
  const r=(Array.isArray(H.rooms)?H.rooms:[]).find(function(x){return x&&x.climate===entity;})||{};
  const nums=function(v){return Array.isArray(v)?v.map(rocHcNum).filter(isFinite):null;};
  const q=nums(r.quick)||nums(H.quick);
  const rg=nums(r.range)||nums(H.range);
  const st=rocHcNum(r.step)>0?rocHcNum(r.step):(rocHcNum(H.step)>0?rocHcNum(H.step):0.5);
  const du=Array.isArray(H.durations)?H.durations.filter(function(d){return['always','2h','evening','morning'].indexOf(d)>=0;}):null;
  const tm=function(v,d){return typeof v==='string'&&/^\d{1,2}:\d{2}$/.test(v)?v:d;};
  return{name:r.name||'',quick:q&&q.length?q:[21,22,22.5,23],step:st,range:rg&&rg.length===2&&rg[1]>rg[0]?rg:[16,26],
    durations:du&&du.length?du:['always','2h','evening','morning'],evening:tm(r.evening||H.evening,'22:00'),morning:tm(r.morning||H.morning,'06:00')};
}
// A climate state → what the controller shows (pure).
function rocHcModel(st){
  if(!st)return{na:true};
  const a=st.attributes||{},ss=a.specific_states&&typeof a.specific_states==='object'?a.specific_states:{};
  const rq=a.requested_state&&typeof a.requested_state==='object'?a.requested_state.hvac_mode:null;
  const m={na:st.state==='unavailable'||st.state==='unknown',cur:rocHcNum(a.current_temperature),target:rocHcNum(a.temperature),hum:rocHcNum(a.current_humidity),
    action:a.hvac_action||'',on:st.state!=='off'&&st.state!=='unavailable',min:rocHcNum(a.min_temp),max:rocHcNum(a.max_temp),vtherm:!!a.specific_states};
  m.pause=st.state==='off'&&!!rq&&rq!=='off';
  m.reason=String(ss.hvac_off_reason||'');
  const pp=rocHcNum(a.power_percent),op=rocHcNum(a.on_percent);
  m.pw=isFinite(pp)?pp:(isFinite(op)?op*100:NaN);
  m.slope=rocHcNum(ss.temperature_slope);
  const tp=a.timed_preset_manager&&typeof a.timed_preset_manager==='object'?a.timed_preset_manager:null;
  m.timed=tp&&tp.is_active&&tp.end_time?String(tp.end_time):'';
  m.safety=!!(a.safety_manager&&a.safety_manager.safety_state==='on');
  return m;
}
function rocHcDur(lang,min){if(!(min>0))return'';const h=Math.floor(min/60),mm=Math.round(min%60);return h?(mm?rocHcT(lang,'hr',{h:h,m:mm}):rocHcT(lang,'hr0',{h:h})):rocHcT(lang,'min',{n:Math.max(1,mm)});}
function rocHcStatus(lang,m,target){
  if(m.na)return{cls:'na',text:rocHcT(lang,'na')};
  if(m.safety)return{cls:'warn',text:rocHcT(lang,'safety',{pw:isFinite(m.pw)?Math.round(m.pw):'?'})};
  if(m.pause)return{cls:'pause',text:/central/.test(m.reason)?rocHcT(lang,'pause_central'):(/window/.test(m.reason)?rocHcT(lang,'pause_window'):rocHcT(lang,'pause'))};
  if(!m.on)return{cls:'off',text:rocHcT(lang,'off')};
  if(m.action==='heating'||m.action==='preheating'){
    let s=isFinite(m.pw)?rocHcT(lang,'heat_pw',{pw:Math.round(m.pw)}):rocHcT(lang,'heat');
    const t=isFinite(target)?target:m.target;
    if(isFinite(m.slope)&&m.slope>0.05&&isFinite(t)&&isFinite(m.cur)&&t>m.cur)s+=' · '+rocHcT(lang,'eta',{t:rocHcDur(lang,(t-m.cur)/m.slope*60)});
    return{cls:'heat',text:s};
  }
  if(isFinite(m.cur)&&isFinite(m.target)&&m.cur>=m.target-0.15)return{cls:'idle',text:rocHcT(lang,'hold',{t:rocHcFmt(lang,m.target)+' °C'})};
  return{cls:'idle',text:rocHcT(lang,'wait')};
}
// Minutes until `kind` ('2h' | 'evening' | 'morning') from `now` (a Date); evening / morning are HH:MM.
function rocHcUntil(kind,cfg,now){
  now=now||new Date();
  const mh=/^(\d+)h$/.exec(String(kind));if(mh)return Math.min(1440,+mh[1]*60); // '2h'; B's '3h' (7.5.0)
  const hm=String(kind==='evening'?cfg.evening:cfg.morning).split(':'),d=new Date(now.getTime());
  d.setHours(+hm[0],+hm[1],0,0);
  if(d.getTime()<=now.getTime()+60000)d.setDate(d.getDate()+1);
  return Math.max(1,Math.min(1440,Math.round((d.getTime()-now.getTime())/60000)));
}
// VTherm's boost preset number entity of the same device (null without one: no time limits).
function rocHcBoost(hass,entity){
  const E=hass&&hass.entities;if(!E||!E[entity])return null;
  const dev=E[entity].device_id;if(!dev)return null;
  const id=Object.keys(E).find(function(k){return E[k]&&E[k].device_id===dev&&/^number\..*_preset_boost_temp$/.test(k);});
  return id&&hass.states[id]?id:null;
}
// Set the target: kept (set_temperature, a running timed preset cancelled first) or for a while.
function rocHcCommit(hass,entity,t,dur,cfg,model){
  const call=function(d,s,data){try{const p=hass.callService(d,s,data);return p&&p.then?p:Promise.resolve();}catch(e){return Promise.reject(e);}};
  const boost=dur&&dur!=='always'?rocHcBoost(hass,entity):null;
  if(boost)return call('number','set_value',{entity_id:boost,value:t}).then(function(){return call('versatile_thermostat','set_timed_preset',{entity_id:entity,preset:'boost',duration_minutes:rocHcUntil(dur,cfg)});});
  const first=model&&model.timed?call('versatile_thermostat','cancel_timed_preset',{entity_id:entity}):Promise.resolve();
  return first.then(function(){return call('climate','set_temperature',{entity_id:entity,temperature:t});});
}
const ROC_HC_CSS='.roc-hc-bd{position:absolute;inset:0;z-index:410;background:rgba(0,0,0,.4);}.roc-hc-bd.hc-lite{background:rgba(0,0,0,.12);}'
  +'.roc-hc{position:absolute;z-index:411;top:0;right:0;bottom:0;width:min(380px,92%);box-sizing:border-box;overflow-y:auto;background:var(--card-background-color,#1c1f24);color:var(--primary-text-color,#f2f3f5);border-radius:14px 0 0 14px;box-shadow:0 8px 30px rgba(0,0,0,.5);padding:16px 18px 18px;display:flex;flex-direction:column;gap:14px;font:14px/1.4 var(--paper-font-body1_-_font-family,system-ui,sans-serif);}'
  +'.roc-hc.hc-bottom{top:auto;left:0;width:auto;max-height:88%;border-radius:14px 14px 0 0;}'
  +'.hc-hd{display:flex;align-items:flex-start;gap:10px}.hc-hd>div{flex:1;min-width:0}.hc-room{font-size:13px;color:var(--secondary-text-color,#9aa3ad);font-weight:600}'
  +'.hc-cur{font-size:30px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1.15}.hc-cur small{font-size:14px;font-weight:400;color:var(--secondary-text-color,#9aa3ad);margin-left:8px}'
  +'.hc-x{background:none;border:0;color:inherit;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:22px;line-height:1}'
  +'.hc-st{display:flex;align-items:center;gap:8px;font-size:13px}.hc-st i{width:9px;height:9px;border-radius:50%;background:#7d8590;flex:none}'
  +'.hc-st.heat i{background:#ff7a5c;box-shadow:0 0 8px #ff7a5c}.hc-st.pause i,.hc-st.warn i{background:#f5b041}.hc-st.off i,.hc-st.na i{background:#4b5260}'
  +'.hc-tgt{display:flex;align-items:center;justify-content:center;gap:18px}.hc-tgt button{width:52px;height:52px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:inherit;font-size:26px;cursor:pointer}'
  +'.hc-val{text-align:center;min-width:120px}.hc-val b{font-size:44px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1}.hc-val span{font-size:18px;margin-left:2px}.hc-val small{display:block;font-size:12px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.hc-val.pend b{color:#ffb35c}'
  +'.hc-row{display:flex;flex-wrap:wrap;gap:8px}.hc-row button{flex:1 1 0;min-width:64px;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-variant-numeric:tabular-nums;cursor:pointer}'
  +'.hc-row button.on{background:rgba(255,122,92,.18);border-color:#ff7a5c;color:#ffd6cb}'
  +'.hc-rng{width:100%;accent-color:#ff7a5c;margin:0}.hc-rl{display:flex;justify-content:space-between;font-size:11px;color:var(--secondary-text-color,#9aa3ad);margin-top:-8px}'
  +'.hc-lbl{font-size:11px;color:var(--secondary-text-color,#9aa3ad);margin-bottom:-6px}'
  +'.hc-timed{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;background:rgba(255,179,92,.1);border-radius:10px;padding:8px 10px}.hc-timed:empty{display:none}'
  +'.hc-timed button{background:none;border:1px solid rgba(255,255,255,.2);border-radius:8px;color:inherit;padding:5px 10px;cursor:pointer;min-height:32px}'
  +'.hc-ch{position:relative}.hc-ch svg{display:block;width:100%;height:110px}.hc-chl{display:flex;justify-content:space-between;font-size:11px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.hc-chy{position:absolute;left:2px;font-size:10px;color:var(--secondary-text-color,#9aa3ad);font-variant-numeric:tabular-nums;pointer-events:none;line-height:1}'
  +'.hc-lg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;color:var(--secondary-text-color,#9aa3ad);margin-top:2px}.hc-lg i{display:inline-block;width:12px;height:0;vertical-align:middle;margin-right:4px;border-top:2px solid #ffb35c}'
  +'.hc-lg i.g{border-top:2px dashed #9aa3ad}.hc-lg i.p{height:8px;border:0;background:#ff7a5c;opacity:.7}.hc-lg i.z{height:8px;border:0;background:#6d7480}.hc-lg i.s{height:8px;border:0;background:#f5b041}'
  +'.hc-ft{display:flex;gap:8px}.hc-ft button{flex:1;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:none;color:inherit;font:inherit;cursor:pointer}'
  +'.roc-hc button:focus-visible,.roc-hc input:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}';
function rocHcEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function rocHcOpen(card,entity){
  if(!card||!entity||!card._hass)return;
  rocHcClose(card);
  if(card._hp)rocHpClose(card); // 7.3.0: the house panel gives way to the room
  if(card._lc)rocLcClose(card);if(card._xp)rocXpClose(card); // 7.4.0: and so do the light controller and the lens panels
  if(card._hs)rocHsClose(card);if(card._ad)rocAdClose(card); // 7.5.0: the quick mode and the administration
  card._heat={entity:entity,dur:'always',pend:NaN,pendT:0,hist:null,histAt:0};
  if(!card._heatKey){card._heatKey=function(e){if(e.key==='Escape'&&card._heat)rocHcClose(card);};document.addEventListener('keydown',card._heatKey);}
  rocHcMount(card);rocHcUpdate(card);rocHcHistory(card);
  if(card._fpInst&&card._fpInst.setFocus)card._fpInst.setFocus(entity); // 7.3.0: outlined on the plan
}
function rocHcClose(card){
  const H=card&&card._heat;if(!H)return;
  clearTimeout(H.t);
  if(H.el&&H.el.parentNode)H.el.parentNode.removeChild(H.el);
  if(H.bd&&H.bd.parentNode)H.bd.parentNode.removeChild(H.bd);
  card._heat=null;
  if(card._fpInst&&card._fpInst.setFocus)card._fpInst.setFocus('');
  if(card._heatKey){document.removeEventListener('keydown',card._heatKey);card._heatKey=null;}
}
function rocHcMount(card){
  const H=card._heat,sr=card.shadowRoot,wrap=sr&&sr.querySelector('.wrap');if(!wrap)return;
  const lang=rocHcLang(card._hass),cfg=rocHcCfg(card._config,H.entity);
  const bd=document.createElement('div');bd.className='roc-hc-bd'+(card._fpActive?' hc-lite':'');bd.addEventListener('click',function(){rocHcClose(card);});
  const el=document.createElement('div');el.className='roc-hc'+(wrap.clientWidth&&wrap.clientWidth<600?' hc-bottom':'');
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  const T=function(k,v){return rocHcEsc(rocHcT(lang,k,v));};
  const durLbl={always:T('always'),'2h':T('h2'),evening:T('evening',{t:cfg.evening}),morning:T('morning')};
  el.innerHTML='<style>'+ROC_HC_CSS+'</style>'
    +'<div class="hc-hd"><div><div class="hc-room" data-hc-name></div><div class="hc-cur" data-hc-cur></div></div><button class="hc-x" data-hc="close" aria-label="'+T('close')+'">×</button></div>'
    +'<div class="hc-st" data-hc-st><i></i><span></span></div>'
    +'<div class="hc-tgt"><button data-hc="minus" aria-label="−">−</button><div class="hc-val" data-hc-val><b></b><span>°C</span><small>'+T('target')+'</small></div><button data-hc="plus" aria-label="+">+</button></div>'
    +'<div class="hc-lbl">'+T('quick')+'</div><div class="hc-row" data-hc-quick>'+cfg.quick.map(function(q){return'<button data-hc="q" data-v="'+q+'">'+rocHcEsc(rocHcFmt(lang,q))+'°</button>';}).join('')+'</div>'
    +'<input class="hc-rng" type="range" data-hc-rng min="'+cfg.range[0]+'" max="'+cfg.range[1]+'" step="'+cfg.step+'" aria-label="'+T('ruler')+'"><div class="hc-rl"><span>'+rocHcEsc(rocHcFmt(lang,cfg.range[0],0))+'°</span><span>'+rocHcEsc(rocHcFmt(lang,cfg.range[1],0))+'°</span></div>'
    +'<div data-hc-durw><div class="hc-lbl">'+T('dur')+'</div><div class="hc-row" data-hc-dur style="margin-top:12px">'+cfg.durations.map(function(d){return'<button data-hc="d" data-v="'+d+'">'+durLbl[d]+'</button>';}).join('')+'</div></div>'
    +'<div class="hc-timed" data-hc-timed></div>'
    +'<div class="hc-ch"><svg data-hc-ch viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true"></svg><span class="hc-chy" data-hc-yhi style="top:2px"></span><span class="hc-chy" data-hc-ylo style="top:66px"></span>'
    +'<div class="hc-chl"><span>'+T('ago')+'</span><span>'+T('now')+'</span></div>'
    +'<div class="hc-lg" data-hc-lg><span><i></i>'+T('lg_t')+'</span><span><i class="g"></i>'+T('lg_g')+'</span><span><i class="p"></i>'+T('lg_p')+'</span><span data-lg="z" hidden><i class="z"></i>'+T('lg_z')+'</span><span data-lg="s" hidden><i class="s"></i>'+T('lg_s')+'</span></div></div>'
    +'<div class="hc-ft"><button data-hc="power"></button><button data-hc="more">'+T('more')+'</button></div>';
  el.addEventListener('click',function(e){
    const b=e.target.closest&&e.target.closest('[data-hc]');if(!b)return;
    const k=b.getAttribute('data-hc'),m=rocHcModel(card._hass.states[H.entity]);
    const cur=isFinite(H.pend)?H.pend:m.target;
    if(k==='close')rocHcClose(card);
    else if(k==='minus'||k==='plus')rocHcSet(card,(isFinite(cur)?cur:cfg.quick[0])+(k==='plus'?cfg.step:-cfg.step));
    else if(k==='q')rocHcSet(card,rocHcNum(b.getAttribute('data-v')));
    else if(k==='d'){H.dur=b.getAttribute('data-v');H.durSet=true;rocHcSet(card,isFinite(cur)?cur:cfg.quick[0],true);}
    else if(k==='cancel')card._hass.callService('versatile_thermostat','cancel_timed_preset',{entity_id:H.entity});
    else if(k==='power')card._hass.callService('climate','set_hvac_mode',{entity_id:H.entity,hvac_mode:m.on||m.pause?'off':'heat'});
    else if(k==='more'){
      if(rocAdAllowed(card._hass,card._config)){rocHcClose(card);rocAdOpen(card,'log');return;} // 7.5.1: admins get the event log and the settings check here
      const ev=new Event('hass-more-info',{bubbles:true,composed:true});ev.detail={entityId:H.entity};card.dispatchEvent(ev);rocHcClose(card);}
  });
  const rng=el.querySelector('[data-hc-rng]');
  rng.addEventListener('input',function(){rocHcSet(card,rocHcNum(rng.value));});
  rocPanelAttach(card,wrap,bd,el); // 7.9.3: pinned to the screen in portrait
  H.el=el;H.bd=bd;H.cfg=cfg;H.lang=lang;
  const x=el.querySelector('[data-hc="close"]');if(x)try{x.focus();}catch(_){}
}
// A new target: shown at once, sent after a short pause (one call for a run of taps).
function rocHcSet(card,v,now){
  const H=card._heat;if(!H||!isFinite(v))return;
  const m=rocHcModel(card._hass.states[H.entity]),cfg=H.cfg;
  const lo=isFinite(m.min)?Math.max(m.min,cfg.range[0]):cfg.range[0],hi=isFinite(m.max)?Math.min(m.max,cfg.range[1]):cfg.range[1];
  H.pend=Math.round(Math.max(lo,Math.min(hi,v))*10)/10;
  rocHcUpdate(card);
  clearTimeout(H.t);
  H.t=setTimeout(function(){
    if(card._heat!==H)return;
    const t=H.pend;H.pendT=Date.now();
    rocHcCommit(card._hass,H.entity,t,H.dur,cfg,rocHcModel(card._hass.states[H.entity])).catch(function(e){console.warn('[room-overlay-card] heating',e);});
  },now?0:900);
}
function rocHcUpdate(card){
  const H=card._heat;if(!H)return;
  const sr=card.shadowRoot;
  if(!H.el||!H.el.isConnected){if(sr&&sr.querySelector('.wrap')){H.el=null;rocHcMount(card);}if(!H.el)return;}
  const el=H.el,lang=H.lang,st=card._hass.states[H.entity],m=rocHcModel(st);
  // a sent target counts as arrived once the thermostat reports it (or after 15 s)
  if(isFinite(H.pend)&&H.pendT&&(Math.abs(m.target-H.pend)<0.05||Date.now()-H.pendT>15000)){H.pend=NaN;H.pendT=0;}
  const tgt=isFinite(H.pend)?H.pend:m.target;
  const nm=H.cfg.name||(st&&st.attributes&&st.attributes.friendly_name)||H.entity;
  const q=function(s){return el.querySelector(s);};
  q('[data-hc-name]').textContent=nm;
  el.setAttribute('aria-label',nm);
  q('[data-hc-cur]').innerHTML=rocHcEsc(rocHcFmt(lang,m.cur))+' °C'+(isFinite(m.hum)?'<small>'+rocHcEsc(rocHcFmt(lang,m.hum,0))+' %</small>':'');
  const s=rocHcStatus(lang,m,tgt),sb=q('[data-hc-st]');sb.className='hc-st '+s.cls;sb.querySelector('span').textContent=s.text;
  const v=q('[data-hc-val]');v.classList.toggle('pend',isFinite(H.pend));v.querySelector('b').textContent=rocHcFmt(lang,tgt);
  [].forEach.call(el.querySelectorAll('[data-hc="q"]'),function(b){b.classList.toggle('on',Math.abs(rocHcNum(b.getAttribute('data-v'))-tgt)<0.05);});
  const rng=q('[data-hc-rng]');if(isFinite(tgt)&&card.shadowRoot.activeElement!==rng)rng.value=String(tgt);
  const boost=rocHcBoost(card._hass,H.entity);
  q('[data-hc-durw]').style.display=boost?'':'none';
  // 7.5.1: while a time-limited target runs, "Keep" is not lit (it would read as kept for good) until a duration is picked
  [].forEach.call(el.querySelectorAll('[data-hc="d"]'),function(b){b.classList.toggle('on',b.getAttribute('data-v')===H.dur&&!(m.timed&&!H.durSet));});
  const mb=q('[data-hc="more"]'),ml=rocHcT(lang,rocAdAllowed(card._hass,card._config)?'more_ad':'more');if(mb.textContent!==ml)mb.textContent=ml;
  const tm=q('[data-hc-timed]');
  if(m.timed){const d=new Date(m.timed);tm.innerHTML='<span>'+rocHcEsc(rocHcT(lang,'timed',{t:isNaN(d)?'':d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}))}))+'</span><button data-hc="cancel">'+rocHcEsc(rocHcT(lang,'cancel'))+'</button>';}
  else tm.innerHTML='';
  q('[data-hc="power"]').textContent=rocHcT(lang,m.on||m.pause?'turn_off':'turn_on');
  if(H.hist&&Date.now()-H.histAt>300000)rocHcHistory(card);
}
// 7.9.3: the panels that open over the card (heating controller, quick mode, house panel, the lights
// and cleaning panels, the light controller, the administration) sit in the image area. In the
// portrait profile that area is only the photo on a room page, and a bottom sheet was cut off —
// there they are pinned to the screen, as the section panels are (roc-pm).
function rocPanelAttach(card,wrap,bd,el){
  wrap.appendChild(bd);wrap.appendChild(el);
  if(card._profile!=='portrait')return;
  bd.style.position='fixed';el.style.position='fixed';el.style.paddingBottom='calc(env(safe-area-inset-bottom,0px) + '+(getComputedStyle(el).paddingBottom||'0px')+')';
}
// The last 24 h: temperature, target (dashed) and when it heated (bands).
function rocHcHistory(card){
  const H=card._heat;if(!H||!card._hass||typeof card._hass.callWS!=='function')return;
  H.histAt=Date.now();
  const start=new Date(Date.now()-86400000).toISOString();
  Promise.resolve(card._hass.callWS({type:'history/history_during_period',start_time:start,entity_ids:[H.entity],minimal_response:false,no_attributes:false,significant_changes_only:false})).then(function(r){
    if(card._heat!==H)return;
    const rows=(r&&r[H.entity])||[];let last={};
    // 7.4.0: what the user asked for (requested_state — VTherm's own target drops to 10 °C in its
    // safety mode and when the central mode stops it), the power, a pause, the safety preset
    H.hist=rows.map(function(x){
      const a=x.a||last;last=a;const st=x.s||x.state||'';
      const rq=a.requested_state&&typeof a.requested_state==='object'?a.requested_state:null;
      const pp=rocHcNum(a.power_percent),op=rocHcNum(a.on_percent);
      const pw=st==='off'||st==='unavailable'?0:(isFinite(pp)?pp:(isFinite(op)?op*100:(a.hvac_action==='heating'?100:0)));
      const on=st!=='off'&&st!=='unavailable'&&st!=='unknown';
      return{t:(x.lu||x.last_updated||0)*(typeof x.lu==='number'?1000:1),c:rocHcNum(a.current_temperature),
        // 7.5.0: heating normally (a timed preset too — its requested target stays the old one) → the target it holds
        g:on&&a.preset_mode!=='safety'&&isFinite(rocHcNum(a.temperature))?rocHcNum(a.temperature):(rq&&isFinite(rocHcNum(rq.target_temperature))?rocHcNum(rq.target_temperature):NaN),
        wants:on||!!(rq&&rq.hvac_mode&&rq.hvac_mode!=='off'),pw:Math.max(0,Math.min(100,pw)),
        z:st==='off'&&!!(rq&&rq.hvac_mode&&rq.hvac_mode!=='off'),sf:a.preset_mode==='safety'};
    }).filter(function(p){return p.t;});
    rocHcChart(card);
  }).catch(function(){});
}
function rocHcChart(card){
  const H=card._heat;if(!H||!H.el||!H.hist)return;
  const svg=H.el.querySelector('[data-hc-ch]');if(!svg)return;
  const now=Date.now(),t0=now-86400000,P=H.hist.filter(function(p){return isFinite(p.c);});
  if(P.length<2){svg.innerHTML='';return;}
  // y range: the temperature and the wanted targets (a dropped 10 °C would flatten everything)
  let lo=Infinity,hi=-Infinity;H.hist.forEach(function(p){[p.c,p.wants?p.g:NaN].forEach(function(v){if(isFinite(v)&&v>5){lo=Math.min(lo,v);hi=Math.max(hi,v);}});});
  lo=Math.floor((lo-0.3)*2)/2;hi=Math.ceil((hi+0.3)*2)/2;if(hi-lo<2){const m=(hi+lo)/2;lo=Math.floor((m-1)*2)/2;hi=lo+2;}
  const X=function(t){return Math.max(0,Math.min(300,(t-t0)/86400000*300));},Y=function(v){return(4+(hi-v)/(hi-lo)*68).toFixed(1);};
  // the 24 h in 96 quarter-hour slots: the mean power (bar), any pause, any safety mode
  const N=96,slot=86400000/N,pw=new Array(N).fill(0),cov=new Array(N).fill(0),zz=new Array(N).fill(false),sf=new Array(N).fill(false);
  H.hist.forEach(function(p,i){
    const a=Math.max(p.t,t0),b=Math.min(i+1<H.hist.length?H.hist[i+1].t:now,now);if(!(b>a))return;
    for(let k=Math.floor((a-t0)/slot);k<=Math.min(N-1,Math.floor((b-1-t0)/slot));k++){
      const s0=t0+k*slot,ov=Math.min(b,s0+slot)-Math.max(a,s0);if(ov<=0)continue;
      pw[k]+=p.pw*ov;cov[k]+=ov;if(p.z)zz[k]=true;if(p.sf)sf[k]=true;
    }
  });
  let bars='';const bw=300/N;
  for(let k=0;k<N;k++){
    const x=(k*bw).toFixed(2),m=cov[k]?pw[k]/cov[k]:0;
    if(m>0.5){const h=(m/100*22).toFixed(1);bars+='<rect x="'+x+'" y="'+(102-h).toFixed(1)+'" width="'+(bw+0.05).toFixed(2)+'" height="'+h+'" fill="#ff7a5c" opacity="'+(0.35+0.5*m/100).toFixed(2)+'"/>';}
    if(zz[k])bars+='<rect x="'+x+'" y="104" width="'+(bw+0.05).toFixed(2)+'" height="6" fill="#6d7480"/>';
    if(sf[k])bars+='<rect x="'+x+'" y="104" width="'+(bw+0.05).toFixed(2)+'" height="6" fill="#f5b041"/>';
  }
  // the target: steps, broken where nothing was wanted (off without a request)
  let gl='',open=false;
  H.hist.forEach(function(p,i){
    const te=i+1<H.hist.length?H.hist[i+1].t:now;
    if(!p.wants||!isFinite(p.g)||p.g<=5||te<t0){open=false;return;}
    gl+=(open?'L':'M')+X(Math.max(p.t,t0)).toFixed(1)+' '+Y(p.g)+'H'+X(te).toFixed(1);open=true;
  });
  let tl='';P.forEach(function(p,i){tl+=(i?'L':'M')+X(p.t).toFixed(1)+' '+Y(p.c);});tl+='H300';
  const grid=[lo,hi].map(function(v){return'<line x1="0" x2="300" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="rgba(255,255,255,.08)" stroke-width="1" vector-effect="non-scaling-stroke"/>';}).join('');
  svg.innerHTML=grid+bars+'<path d="'+gl+'" fill="none" stroke="#9aa3ad" stroke-width="1.2" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>'
    +'<path d="'+tl+'" fill="none" stroke="#ffb35c" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>';
  const q=function(s){return H.el.querySelector(s);};
  q('[data-hc-yhi]').textContent=rocHcFmt(H.lang,hi)+'°';q('[data-hc-ylo]').textContent=rocHcFmt(H.lang,lo)+'°';
  q('[data-lg="z"]').hidden=!zz.some(Boolean);q('[data-lg="s"]').hidden=!sf.some(Boolean);
}
// ---- Lenses on the floor plan + the house heating panel (7.3.0, HEATING_PLAN.md decision 10) -----
// The floor plan page is the hub: one plan, switchable lenses. A lens is a preset over the plan's
// layers — what is emphasised, what a tap on a room does, which panel its dock button opens:
//   overview (default) — the plan as it always was, a tap switches to the room;
//   heating — loops and thermostats in front, now → target on every label, a tap opens the room's
//             heating controller (A, 67-heat-control.js) beside the plan.
// The lenses sit in a dock under the plan, next to optional section launchers (floorplan.dock).
// Every lens button carries a badge in every lens, so an event is seen without switching; a lens
// never switches by itself. A tap on the active lens's button opens its panel — for heating the
// house panel (C): rooms, the house mode (Versatile Thermostat's central mode), the boiler, the
// tariff and the main supply. A banner on the plan says when the central mode stopped the heating.
// Config: floorplan.lenses / lens / dock / pause_banner; the house entities in the card's
// `heating:` block (central_mode, boiler, tariff, supply), the VTherm ones found by themselves.
const ROC_LENSES={overview:{icon:'mdi:floor-plan'},lights:{icon:'mdi:lightbulb-group'},heating:{icon:'mdi:heating-coil'},cleaning:{icon:'roc:vacuum'}}; // 7.9.3: the vacuum widget's robot pictogram (was mdi:broom); 7.4.0: lights, cleaning (69-lights-clean.js)
const ROC_HP_STR={
  en:{lens_overview:'Overview',lens_heating:'Heating',house:'Heating · house',mode:'House mode',boiler:'Heater',b_on:'running',b_off:'off',
    hot_water:'Hot water',hw_heat:'heating',hw_target:'target {t}',
    tariff:'Tariff',high:'high (VT)',low:'low (NT)',supply:'Main supply',rooms:'Rooms',close:'Close',
    ban_central:'Heating paused by the central mode',ban_mode:'mode: {m}',since:'since {t}',
    heat_n:'{n} heating',none_heat:'Nothing heats',warn:'Check: {r}',
    m_Auto:'Auto','m_Stopped':'Stopped','m_Heat only':'Heat only','m_Cool only':'Cool only','m_Frost protection':'Frost protection'},
  cs:{lens_overview:'Přehled',lens_heating:'Topení',house:'Topení · dům',mode:'Režim domu',boiler:'Kotel',b_on:'běží',b_off:'stojí',
    hot_water:'Teplá voda',hw_heat:'ohřívá',hw_target:'cíl {t}',
    tariff:'Tarif',high:'vysoký (VT)',low:'nízký (NT)',supply:'Hlavní přívod',rooms:'Místnosti',close:'Zavřít',
    ban_central:'Topení pozastaveno centrálním režimem',ban_mode:'režim: {m}',since:'od {t}',
    heat_n:'Topí {n}',none_heat:'Nic netopí',warn:'Zkontroluj: {r}',
    m_Auto:'Automaticky','m_Stopped':'Zastaveno','m_Heat only':'Jen topení','m_Cool only':'Jen chlazení','m_Frost protection':'Proti mrazu'},
};
// 8.0.3: write a panel fragment only when its HTML changed. Comparing against innerHTML
// serialised the DOM back on every tick, and markup the browser re-serialises differently
// (an escaped apostrophe, say) never compared equal, so that fragment was rebuilt each time.
function rocHtml(el,h){
  if(!el||el._rocH===h)return;
  el._rocH=h;el.innerHTML=h;
}
function rocHpT(lang,k,v){const t=ROC_HP_STR[lang]||ROC_HP_STR.en;let s=t[k]!=null?t[k]:(ROC_HP_STR.en[k]!=null?ROC_HP_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
// The lenses of a plan page: floorplan.lenses (known names, in order), else overview, then lights
// (a plan room with lights), heating (a thermostat) and cleaning (AnyVac on the plan) — each when
// the plan has something for it. One lens = no lens buttons.
function rocFpLenses(def){
  if(!def)return[];
  let l=Array.isArray(def.lenses)?def.lenses.map(String).filter(function(x,i,a){return ROC_LENSES[x]&&a.indexOf(x)===i;}):null;
  if(!l){
    const R=(Array.isArray(def.rooms)?def.rooms:[]).filter(function(r){return r&&typeof r==='object';});
    l=['overview'];
    if(R.some(function(r){return Array.isArray(r.lights)?r.lights.length:!!r.lights;}))l.push('lights');
    if(R.some(function(r){return r.climate;}))l.push('heating');
    if((def.source&&def.source.anyvac)||(Array.isArray(def.vacuums)&&def.vacuums.length)||R.some(function(r){return r.anyvac_room;}))l.push('cleaning');
  }
  return l;
}
// The lens shown now: the one picked on this page, else floorplan.lens, else the first. Null on a
// page with fewer than two lenses (the plan then draws as before 7.3.0).
function rocFpLensCur(card,def,idx){
  const l=rocFpLenses(def);if(l.length<2)return null;
  const by=card._fpLensBy||{},k=idx==null?card._roomIdx:idx;
  if(by[k]&&l.indexOf(by[k])>=0)return by[k];
  return l.indexOf(def.lens)>=0?def.lens:l[0];
}
// The thermostats the house panel lists: the plan's rooms (of this page, else the first plan in the
// card), then heating.rooms; each with the name the user knows the room by.
function rocHpRooms(cAll,def){
  const rooms=Array.isArray(cAll&&cAll.rooms)?cAll.rooms:[];
  if(!def){const r=rooms.find(function(x){return x&&x.floorplan&&!x.overview&&typeof x.floorplan==='object';});def=r?r.floorplan:null;}
  const out=[],seen={};
  const add=function(e,nm){if(!e||seen[e])return;seen[e]=1;const c=rocHcCfg(cAll,e);out.push({entity:e,name:c.name||nm||''});};
  (def&&Array.isArray(def.rooms)?def.rooms:[]).forEach(function(r){
    if(!r||!r.climate)return;
    const cr=r.room!=null?rooms.find(function(x){return x&&String(x.id)===String(r.room);}):null;
    add(String(r.climate),r.name||(cr&&cr.overview_tile&&cr.overview_tile.name)||(cr&&cr.name)||'');
  });
  const H=cAll&&cAll.heating&&typeof cAll.heating==='object'?cAll.heating:{};
  (Array.isArray(H.rooms)?H.rooms:[]).forEach(function(r){if(r&&r.climate)add(String(r.climate),r.name);});
  return out;
}
function rocHpName(hass,r){const st=hass&&hass.states[r.entity];return r.name||(st&&st.attributes&&st.attributes.friendly_name)||r.entity;}
// House entities: the card's heating.central_mode / boiler, else Versatile Thermostat's own (its
// central configuration: a select with Auto / Stopped, the central boiler binary sensor).
function rocHpHouse(hass,cAll){
  const H=cAll&&cAll.heating&&typeof cAll.heating==='object'?cAll.heating:{},E=(hass&&hass.entities)||{},S=(hass&&hass.states)||{};
  const vt=function(test){return Object.keys(E).find(function(id){return E[id]&&E[id].platform==='versatile_thermostat'&&S[id]&&test(id,S[id],E[id]);})||'';};
  const mode=typeof H.central_mode==='string'?H.central_mode:(H.central_mode===false?'':vt(function(id,st){const o=st.attributes&&st.attributes.options;return id.indexOf('select.')===0&&Array.isArray(o)&&o.indexOf('Auto')>=0&&o.indexOf('Stopped')>=0;}));
  const boiler=typeof H.boiler==='string'?H.boiler:(H.boiler===false?'':vt(function(id,st,e){return id.indexOf('binary_sensor.')===0&&(e.translation_key==='central_boiler_state'||/central_boiler/.test(id));}));
  const tf=H.tariff&&typeof H.tariff==='object'&&H.tariff.entity?{entity:String(H.tariff.entity),high:String(H.tariff.high_state!=null?H.tariff.high_state:'on')}:null;
  // 7.4.0: the hot water (a water_heater — not the heating boiler): heating.water_heater, else the only one there is
  const whs=Object.keys(S).filter(function(id){return id.indexOf('water_heater.')===0;});
  const wh=typeof H.water_heater==='string'?H.water_heater:(H.water_heater===false?'':(whs.length===1?whs[0]:''));
  const sup=(Array.isArray(H.supply)?H.supply:[]).map(function(x){return x&&typeof x==='object'?{entity:String(x.entity||''),name:x.name||''}:{entity:String(x||''),name:''};}).filter(function(x){return x.entity;});
  return{mode:mode,boiler:boiler,relay:rocHgRelay(boiler&&S[boiler]),tariff:tf,supply:sup,water:wh};
}
// What the heating lens's badge and the banner say, from the thermostats' states (pure).
function rocHeatSum(hass,rooms,house,fault){
  const S=(hass&&hass.states)||{};
  const o={heat:0,pw:0,pause:false,since:'',warn:[],high:false};
  rooms.forEach(function(r){
    const st=S[r.entity],m=rocHcModel(st);
    const a=(st&&st.attributes)||{},hf=a.heating_failure_detection_manager&&typeof a.heating_failure_detection_manager==='object'?a.heating_failure_detection_manager:null;
    if(!st||m.na||m.safety||(hf&&hf.heating_failure_state==='on'))o.warn.push(rocHpName(hass,r));
    if(m.on&&(m.action==='heating'||m.action==='preheating')){o.heat++;if(isFinite(m.pw))o.pw=Math.max(o.pw,m.pw);}
    if(m.pause&&/central/.test(m.reason)){o.pause=true;const lc=st.last_changed||'';if(lc&&(!o.since||lc<o.since))o.since=lc;}
  });
  if(house&&house.tariff){const t=S[house.tariff.entity];o.high=!!t&&String(t.state)===house.tariff.high;}
  // one badge: ! (a thermostat to check) > ❚❚ (paused) > VT (high tariff) > how many heat
  if(fault)o.fault=rocHgT(rocHcLang(hass),'t_'+fault.kind); // 8.3.0: the heater guard
  o.badge=o.warn.length||o.fault?{t:'!',c:'var(--roc-alert-c)'}:(o.pause?{t:'II',c:'#f5b041'}:(o.high?{t:'VT',c:'#9aa3ad'}:(o.heat?{t:String(o.heat),c:''}:null)));
  return o;
}
const ROC_FPD_CSS='.roc-fp-dk{position:absolute;left:0;right:0;bottom:0;height:var(--roc-fpd-h,60px);display:flex;align-items:center;justify-content:safe center;gap:var(--roc-ov-dgap,clamp(6px,2.2vw,14px));padding:0 10px;box-sizing:border-box;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;z-index:2;}.roc-fp-dk::-webkit-scrollbar{display:none}.roc-fp-dk>*{flex:none}'
  +'.roc-fp-dk .ico{position:relative!important;}.roc-fp-dk .ico.roc-lens-on{box-shadow:0 0 0 2px var(--roc-active-c);}'
  +'.roc-fp-sep{width:1px;height:26px;background:rgba(255,255,255,.18);}'
  +'.roc-fp-ban{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:3;max-width:calc(100% - 24px);box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:16px;background:rgba(40,30,10,.82);border:1px solid #f5b041;color:#ffe2b0;font:600 13px/1.3 var(--paper-font-body1_-_font-family,system-ui,sans-serif);cursor:pointer;flex-wrap:wrap;justify-content:center;text-align:center;-webkit-tap-highlight-color:transparent;}'
  +'.roc-fp-ban.roc-fp-alarm{background:#4a1719;border-color:#ff8f8f;color:#fff;}.roc-fp-ban[hidden]{display:none;}.roc-fp-ban b{font-weight:800;letter-spacing:1px;}.roc-fp-ban span{opacity:.8;font-weight:500;}';
// The dock under the plan: lens buttons, then (floorplan.dock) section launchers. Its buttons go
// through the card's icon pipeline (listeners, section ring and badge), like the overview's dock.
function rocFpDockBuild(card,cAll,def){
  const lenses=rocFpLenses(def),lang=rocHcLang(card._hass),icons=[];
  const lensName=function(l){return l==='lights'||l==='cleaning'?rocLcT(lang,'lens_'+l):rocHpT(lang,'lens_'+l);};
  const cur=rocFpLensCur(card,def);
  const dk=def.dock&&typeof def.dock==='object'?def.dock:(def.dock===true?{}:null);
  const isz=(dk&&dk.size)||'24px';
  const btn=function(id,ic,ttl,extra){
    return'<div class="ico ico-chip'+(extra||'')+'" data-ico="'+escA(id)+'" tabindex="0" role="button" aria-label="'+escA(ttl)+'" title="'+escA(ttl)+'" style="position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent;display:flex;align-items:center;justify-content:center;border-radius:50%;padding:9px;box-sizing:content-box;">'
      +rocLensIconHtml(id,ic,isz)
      +'<span class="ico-ring" data-ico-ring></span><span class="ico-badge" data-ico-badge></span></div>';
  };
  let h='';
  if(lenses.length>1)lenses.forEach(function(l){
    const id='__fplens_'+l,ttl=lensName(l);
    icons.push({id:id,icon:ROC_LENSES[l].icon,size:isz,chip:true,tap_action:{action:'fp-lens',lens:l},_ovDock:true,_fpLens:l});
    h+=btn(id,ROC_LENSES[l].icon,ttl,l===cur?' roc-lens-on':'').replace('role="button"','role="button" aria-pressed="'+(l===cur)+'"');
  });
  if(dk){
    const all=card._getSections(cAll).map(function(sx){return sx.def;});
    const list=Array.isArray(dk.sections)?dk.sections.map(function(id){return all.find(function(d){return d.id===id;});}).filter(Boolean):all;
    if(h&&list.length)h+='<span class="roc-fp-sep" aria-hidden="true"></span>';
    list.forEach(function(d){
      const id='__fpdock_'+d.id,ic=d.icon||'mdi:view-dashboard';
      icons.push({id:id,icon:ic,size:isz,chip:true,tap_action:{action:'open-section',section:d.id},_ovDock:true});
      h+=btn(id,ic,d.title||d.id);
    });
  }
  const ban=lenses.indexOf('heating')>=0?'<div class="roc-fp-ban" data-fp-ban role="status" hidden></div>':'';
  return{html:(h?'<div class="roc-fp-dk" data-fp-dock>'+h+'</div>':'')+ban,icons:icons,dock:!!h};
}
// Badges, ring, the active lens and the banner — every state update while the plan page shows.
function rocFpDockUpdate(card){
  const sr=card.shadowRoot,cAll=card._config,hass=card._hass;if(!sr||!hass)return;
  const def=rocFpCfg(cAll,card._roomIdx);if(!def)return;
  const lenses=rocFpLenses(def),cur=rocFpLensCur(card,def),lang=rocHcLang(hass);
  const rooms=rocHpRooms(cAll,def),house=rocHgHouse(card),fault=rocHgNow(card,house),sum=rocHeatSum(hass,rooms,house,fault);
  rocHgWatch(card);
  const other=lenses.some(function(l){return l==='lights'||l==='cleaning';})?rocFpLensBadges(card,def,lang):{};
  lenses.forEach(function(l){
    const el=sr.querySelector('[data-ico="__fplens_'+l+'"]');if(!el)return;
    el.classList.toggle('roc-lens-on',l===cur);el.setAttribute('aria-pressed',String(l===cur));
    rocLensPaint(el,l,other[l],sum,lang); // 7.4.0 lights / cleaning, 7.3.0 heating (7.9.0: shared with the overview dock)
  });
  const ban=sr.querySelector('[data-fp-ban]');
  if(ban){
    ban.classList.toggle('roc-fp-alarm',!!fault);
    if(fault){const x=rocHgText(hass,lang,fault,rooms);rocHtml(ban,'<b>!</b>'+rocHcEsc(x.title)+'<span>· '+rocHcEsc(x.text)+'</span>');ban.hidden=false;return;}
    if(!sum.pause||def.pause_banner===false){ban.hidden=true;return;}
    const ms=house.mode&&hass.states[house.mode],d=sum.since?new Date(sum.since):null;
    const parts=[ms?rocHpT(lang,'ban_mode',{m:rocHpT(lang,'m_'+ms.state)}):'',d&&!isNaN(d)?rocHpT(lang,'since',{t:d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}))}):''].filter(Boolean);
    const html='<b>II</b>'+rocHcEsc(rocHpT(lang,'ban_central'))+(parts.length?'<span>· '+rocHcEsc(parts.join(' · '))+'</span>':'');
    rocHtml(ban,html);
    ban.hidden=false;
  }
}
// 7.9.3: a lens button's icon — an MDI name in <ha-icon>, or `roc:vacuum`, the vacuum widget's
// robot pictogram (the same as on the vacuum widget and the cleaning section)
function rocLensIconHtml(id,ic,isz){
  const st='width:'+isz+';height:'+isz+';display:flex;color:var(--roc-icon-color,#fff);pointer-events:none;position:relative;z-index:2;';
  if(ic==='roc:vacuum')return'<svg data-icoicon="'+escA(id)+'" class="roc-lens-svg" viewBox="'+VW_ICON_VB+'" style="'+escA(st+'overflow:visible;')+'"><g transform="'+VW_ICON_TRANSFORM+'" fill="currentColor">'+VW_ICON_PATHS+'</g></svg>';
  return'<ha-icon data-icoicon="'+escA(id)+'" icon="'+escA(ic)+'" style="'+escA('--mdc-icon-size:'+isz+';'+st)+'"></ha-icon>';
}
// ---- 7.9.0: the lens panels in the overview dock (overview.dock.lenses) ----
// A button per lens panel — heating (the house panel), cleaning, lights — before the section
// launchers. A tap opens the panel straight away (the overview has no plan to switch); the badge
// and ring are the same as on the plan's lens buttons. Each needs what its panel lists: heating a
// thermostat (a plan room's climate or heating.rooms), lights and cleaning a floor plan page.
const ROC_OV_LENSES=['heating','cleaning','lights'];
function rocOvLenses(cAll,dk){
  if(!dk||typeof dk!=='object'||!Array.isArray(dk.lenses))return[];
  const def=rocFpCfgAny(cAll,-1);
  const has=def?rocFpLenses(Object.assign({},def,{lenses:null})):[];
  return dk.lenses.map(String).filter(function(l,i,a){
    if(ROC_OV_LENSES.indexOf(l)<0||a.indexOf(l)!==i)return false;
    return l==='heating'?rocHpRooms(cAll,def).length>0:has.indexOf(l)>=0;
  });
}
function rocOvLensAction(l){return l==='heating'?{action:'heating',view:'house'}:(l==='lights'?{action:'lights',view:'house'}:{action:'cleaning'});}
function rocOvLensName(lang,l){return l==='heating'?rocHpT(lang,'lens_heating'):rocLcT(lang,'lens_'+l);}
// badge, ring, colour and title of one lens button (the plan's dock and the overview's)
function rocLensPaint(el,l,o,sum,lang){
  const b=el.querySelector('[data-ico-badge]'),ring=el.querySelector('[data-ico-ring]'),ic=el.querySelector('ha-icon,.roc-lens-svg');
  if(o){
    const bt=o.badge?o.badge.t:'';
    if(b){if(b.textContent!==bt)b.textContent=bt;b.style.background=o.badge&&o.badge.c?o.badge.c:'';b.style.color=o.badge&&o.badge.c&&o.badge.t!=='!'?'#fff':'';}
    if(ring){const on=o.ring>=0;ring.style.display=on?'block':'none';if(on)ring.style.setProperty('--p',Math.round(o.ring)+'%');}
    if(ic)ic.style.color=o.active?'var(--roc-active-c)':'';
    el.setAttribute('title',o.title);el.setAttribute('aria-label',o.title);
    return;
  }
  if(l!=='heating'||!sum)return;
  const bt=sum.badge?sum.badge.t:'';
  if(b){if(b.textContent!==bt)b.textContent=bt;b.style.background=sum.badge&&sum.badge.c?sum.badge.c:'';b.style.color=sum.badge&&sum.badge.c&&sum.badge.t!=='!'?'#1a1206':'';}
  if(ring){ring.style.display=sum.heat?'block':'none';ring.style.setProperty('--p',Math.round(sum.pw||0)+'%');}
  if(ic)ic.style.color=sum.heat?'var(--roc-active-c)':'';
  const ttl=rocHpT(lang,'lens_heating')+' · '+(sum.heat?rocHpT(lang,'heat_n',{n:sum.heat}):rocHpT(lang,'none_heat'))+(sum.warn.length?' · '+rocHpT(lang,'warn',{r:sum.warn.join(', ')}):'')+(sum.fault?' · '+sum.fault:'');
  el.setAttribute('title',ttl);el.setAttribute('aria-label',ttl);
}
// every state update while the overview page shows
function rocOvLensUpdate(card){
  const sr=card.shadowRoot,cAll=card._config,hass=card._hass;if(!sr||!hass)return;
  rocHgWatch(card);rocHgPaint(card); // 8.3.0: the heater guard — whether or not the dock has the heating button
  const els=sr.querySelectorAll('[data-ico^="__ovlens_"]');if(!els.length)return;
  const lang=rocHcLang(hass),def=rocFpCfgAny(cAll,-1);
  let sum=null,other=null;
  els.forEach(function(el){
    const l=el.getAttribute('data-ico').slice(9);
    if(l==='heating'){if(!sum){const rooms=rocHpRooms(cAll,def);const hs=rocHgHouse(card);sum=rocHeatSum(hass,rooms,hs,rocHgNow(card,hs));}rocLensPaint(el,l,null,sum,lang);}
    else{if(!other)other=def?rocFpLensBadges(card,def,lang):{};rocLensPaint(el,l,other[l],null,lang);}
  });
}
// A lens button: another lens → switch to it; the active one → open its panel.
function rocFpLensTap(card,lens){
  const def=rocFpCfg(card._config,card._roomIdx);if(!def)return;
  const cur=rocFpLensCur(card,def);
  if(lens===cur){if(lens==='heating')rocHpOpen(card);else if(lens==='lights'||lens==='cleaning')rocXpOpen(card,lens);return;}
  if(rocFpLenses(def).indexOf(lens)<0)return;
  card._fpLensBy=Object.assign({},card._fpLensBy||{});card._fpLensBy[card._roomIdx]=lens;
  if(card._fpInst&&card._fpInst.setOptions)card._fpInst.setOptions({lens:lens});
  rocFpDockUpdate(card);
}
// ---- the house panel (C) ----
const ROC_HP_CSS='.roc-hp-bd{position:absolute;inset:0;z-index:408;background:rgba(0,0,0,.35);}'
  +'.roc-hp{position:absolute;z-index:409;left:0;right:0;bottom:0;max-height:78%;overflow-y:auto;box-sizing:border-box;background:var(--card-background-color,#1c1f24);color:var(--primary-text-color,#f2f3f5);border-radius:14px 14px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.45);padding:14px 18px 18px;display:flex;flex-direction:column;gap:14px;font:14px/1.4 var(--paper-font-body1_-_font-family,system-ui,sans-serif);}'
  +'.hp-hd{display:flex;align-items:center;gap:10px}.hp-hd h3{flex:1;margin:0;font-size:16px;font-weight:600}.hp-x{background:none;border:0;color:inherit;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:22px;line-height:1}'
  +'.hp-lbl{font-size:11px;color:var(--secondary-text-color,#9aa3ad);margin-bottom:-8px;text-transform:uppercase;letter-spacing:.04em}'
  +'.hp-modes{display:flex;flex-wrap:wrap;gap:8px}.hp-modes button{flex:1 1 0;min-width:104px;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit;font:inherit;cursor:pointer}'
  +'.hp-modes button.on{background:rgba(255,122,92,.18);border-color:#ff7a5c;color:#ffd6cb}'
  +'.hp-facts{display:flex;flex-wrap:wrap;gap:6px 8px;font-size:13px}.hp-facts>div{border:1px solid rgba(255,255,255,.1);border-radius:14px;background:rgba(255,255,255,.03);padding:3px 10px;white-space:nowrap}.hp-facts span{color:var(--secondary-text-color,#9aa3ad)}.hp-facts b{font-weight:600}.hp-facts b.hot{color:#ffb35c}.hp-facts b.bad{color:#ff8f8f}.hp-facts:empty{display:none}'
  +'.hp-rooms{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}'
  +'.hp-room{text-align:left;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;font:inherit;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:2px;min-height:44px}'
  +'.hp-room .n{font-size:12px;font-weight:600;color:var(--secondary-text-color,#9aa3ad)}.hp-room .t{font-size:22px;font-weight:600;font-variant-numeric:tabular-nums}.hp-room .t small{font-size:13px;font-weight:400;color:var(--secondary-text-color,#9aa3ad);margin-left:6px}'
  +'.hp-room .s{display:flex;align-items:center;gap:6px;font-size:12px}.hp-room .s i{width:8px;height:8px;border-radius:50%;background:#7d8590;flex:none}'
  +'.hp-room.heat{border-color:rgba(255,122,92,.55)}.hp-room.heat .s i{background:#ff7a5c;box-shadow:0 0 6px #ff7a5c}.hp-room.pause .s i,.hp-room.warn .s i{background:#f5b041}.hp-room.off .s i,.hp-room.na .s i{background:#4b5260}'
  +'.hp-ad small{display:block;font-size:11px;opacity:.9;margin-top:1px}.hp-ad small.st-raise,.hp-ad small.st-short,.hp-ad small.st-edge{color:#ffb35c}.hp-ad small.st-lower,.hp-ad small.st-hold{color:#8fd9a6}.hp-ad small.st-settle{color:#6aa8ff}'
  +'.hp-ad{display:flex;gap:8px;border-top:1px solid rgba(255,255,255,.08);padding-top:12px}.hp-ad button{flex:1;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:none;color:inherit;font:inherit;cursor:pointer}.hp-ad b{display:inline-block;min-width:18px;margin-left:6px;border-radius:9px;background:#f5b041;color:#1c1f24;font-size:11px;line-height:18px}'
  +'.roc-hp button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}';
function rocHpOpen(card){
  if(!card||!card._hass)return;
  rocHpClose(card);if(card._heat)rocHcClose(card);if(card._lc)rocLcClose(card);if(card._xp)rocXpClose(card);if(card._hs)rocHsClose(card);if(card._ad)rocAdClose(card);
  const sr=card.shadowRoot,wrap=sr&&sr.querySelector('.wrap');if(!wrap)return;
  const lang=rocHcLang(card._hass),T=function(k,v){return rocHcEsc(rocHpT(lang,k,v));};
  const bd=document.createElement('div');bd.className='roc-hp-bd';bd.addEventListener('click',function(){rocHpClose(card);});
  const el=document.createElement('div');el.className='roc-hp';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',rocHpT(lang,'house'));
  // 8.4.0: a sentence and the last day in one picture (77-heat-day.js), the rooms beside it; the modes and
  // the administration behind two buttons
  el.innerHTML='<style>'+ROC_HP_CSS+ROC_HG_CSS+ROC_HD_CSS+'</style><div class="roc-hg" data-hp-hg role="alert" hidden></div>'
    +'<div class="hp-hd"><div><h3 data-hp-h></h3><p data-hp-x></p></div><button class="hp-x" data-hp="close" aria-label="'+T('close')+'">×</button></div>'
    +'<div class="hp-g"><div class="hd-c" data-hd><div class="hd-hd"><b>'+rocHcEsc(rocHdT(lang,'day'))+'</b><span class="hd-lg" data-hd-lg></span></div><div class="hd-p" data-hd-pic></div></div>'
    +'<div class="hp-side"><div class="hp-rooms" data-hp-rooms></div><div class="hp-facts" data-hp-facts></div>'
    +'<div class="hp-bt"><button data-hp="modes" aria-expanded="false" data-hp-mb>'+T('mode')+'</button>'
    +(rocAdAllowed(card._hass,card._config)?'<button data-hp="admin" data-v="'+(rocStCfg(card._hass,card._config)?'strategy':'check')+'" data-hp-hm>'+rocHcEsc(rocHdT(lang,'details'))+'</button>':'')+'</div>' // 7.5.0: admins only
    +'<div class="hp-modew" data-hp-modew hidden><div class="hp-modes" data-hp-modes></div></div></div></div>';
  el.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('[data-hg]')){rocHgClick(card,e);return;} // 8.3.0
    const b=e.target.closest&&e.target.closest('[data-hp]');if(!b)return;
    const k=b.getAttribute('data-hp');
    if(k==='close')rocHpClose(card);
    else if(k==='modes'){const w=el.querySelector('[data-hp-modew]');w.hidden=!w.hidden;b.setAttribute('aria-expanded',String(!w.hidden));if(!w.hidden&&w.scrollIntoView)w.scrollIntoView({block:'nearest'});} // 8.4.0
    else if(k==='mode'){const P=card._hp;if(P&&P.house.mode)card._hass.callService('select','select_option',{entity_id:P.house.mode,option:b.getAttribute('data-v')});}
    else if(k==='room'){const ent=b.getAttribute('data-v');rocHpClose(card);rocHeatOpen(card,ent);} // 7.5.0: B on a phone when heating.simple says so
    else if(k==='admin'){const v=b.getAttribute('data-v');rocHpClose(card);rocAdOpen(card,v);} // 7.5.0: the administration
  });
  rocPanelAttach(card,wrap,bd,el); // 7.9.3: pinned to the screen in portrait
  card._hp={el:el,bd:bd,lang:lang,sig:''};
  el.style.setProperty('--hd-h',Math.max(200,Math.min(460,(wrap.clientHeight||600)*0.94-250))+'px');
  const pic=el.querySelector('[data-hd-pic]');['pointermove','pointerdown','pointerleave'].forEach(function(n){pic.addEventListener(n,function(e){rocHdPoint(card,e);});});
  if(!card._hpKey){card._hpKey=function(e){if(e.key==='Escape'&&card._hp)rocHpClose(card);};document.addEventListener('keydown',card._hpKey);}
  rocHdLoad(card);rocHpUpdate(card);
  rocStBadge(card); // 8.0.0-beta.3: admins see the strategy's verdict on its button
  const x=el.querySelector('[data-hp="close"]');if(x)try{x.focus();}catch(_){}
}
function rocHpClose(card){
  const P=card&&card._hp;if(!P)return;
  if(P.el&&P.el.parentNode)P.el.parentNode.removeChild(P.el);
  if(P.bd&&P.bd.parentNode)P.bd.parentNode.removeChild(P.bd);
  card._hp=null;card._hpCkN=null;
  if(card._hpKey){document.removeEventListener('keydown',card._hpKey);card._hpKey=null;}
}
function rocHpUpdate(card){
  const P=card._hp;if(!P)return;
  if(!P.el.isConnected){rocHpClose(card);return;} // the card re-rendered: the panel goes with the old DOM
  const hass=card._hass,S=hass.states,lang=P.lang,cAll=card._config;
  const rooms=rocHpRooms(cAll,rocFpCfgAny(cAll,card._roomIdx)),house=rocHpHouse(hass,cAll);P.house=house;
  const q=function(s){return P.el.querySelector(s);};
  // house mode
  const ms=house.mode&&S[house.mode],opts=ms&&Array.isArray(ms.attributes&&ms.attributes.options)?ms.attributes.options:[];
  const cool=rooms.some(function(r){const st=S[r.entity];return st&&Array.isArray(st.attributes.hvac_modes)&&st.attributes.hvac_modes.indexOf('cool')>=0;});
  const mb=q('[data-hp-mb]');mb.style.display=opts.length?'':'none';
  rocHtml(mb,rocHcEsc(rocHpT(lang,'mode'))+(ms?'<small>'+rocHcEsc(rocHpT(lang,'m_'+ms.state)).replace(/^m_/,'')+'</small>':''));
  const mh=opts.filter(function(o){return o!=='Cool only'||cool;}).map(function(o){return'<button data-hp="mode" data-v="'+rocHcEsc(o)+'"'+(ms.state===o?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+rocHcEsc(rocHpT(lang,'m_'+o))+'</button>';}).join('');
  rocHtml(q('[data-hp-modes]'),mh);
  // 8.3.0: the heater guard — the fault, and what the heater does rather than what it is told
  const hgE=q('[data-hp-hg]'),hgF=rocHgNow(card,house),amps=rocHgAmps(hass,rocAdLog(cAll).boilerPhases);
  hgE.hidden=!hgF;hgE.className='roc-hg'+(hgF?' '+hgF.kind:'');
  rocHtml(hgE,hgF?rocHgHtml(lang,hgF,rocHgText(hass,lang,hgF,rooms),false,rocHgBusy(card)):'');
  // boiler · tariff · main supply
  const facts=[];
  const bs=house.boiler&&S[house.boiler];
  if(bs){const w=rocHgWord(lang,bs,hgF,amps);facts.push('<div><span>'+rocHcEsc(rocHpT(lang,'boiler'))+'</span> <b'+(w.c?' class="'+w.c+'"':'')+'>'+rocHcEsc(w.t)+'</b></div>');}
  const ws=house.water&&S[house.water];
  if(ws){const wa=ws.attributes||{},wc=rocHcNum(wa.current_temperature),wt=rocHcNum(wa.temperature),wh=wa.hvac_action==='heating'||ws.state==='heating';
    facts.push('<div><span>'+rocHcEsc(rocHpT(lang,'hot_water'))+'</span> <b'+(wh?' class="hot"':'')+'>'+rocHcEsc(rocHcFmt(lang,wc))+' °C</b>'+(isFinite(wt)?' <span>'+rocHcEsc(rocHpT(lang,'hw_target',{t:rocHcFmt(lang,wt,0)+' °C'}))+'</span>':'')+'</div>');}
  const ts=house.tariff&&S[house.tariff.entity];
  if(ts){const hi=String(ts.state)===house.tariff.high;facts.push('<div><span>'+rocHcEsc(rocHpT(lang,'tariff'))+'</span> <b'+(hi?' class="hot"':'')+'>'+rocHcEsc(rocHpT(lang,hi?'high':'low'))+'</b></div>');}
  house.supply.forEach(function(x){
    const st=S[x.entity];if(!st)return;
    const nm=x.name||(st.attributes&&st.attributes.friendly_name)||x.entity;
    const n=rocHcNum(st.state),u=(st.attributes&&st.attributes.unit_of_measurement)||'';
    facts.push('<div><span>'+rocHcEsc(nm)+'</span> <b>'+rocHcEsc(isFinite(n)?n.toLocaleString(lang,{maximumFractionDigits:n<10?1:0}):st.state)+(u?' '+rocHcEsc(u):'')+'</b></div>');
  });
  const fh=facts.join('');rocHtml(q('[data-hp-facts]'),fh);
  // 8.4.0: the sentence — with a fault the alert above says it
  const cf=rocHdCfg(hass,cAll),role={};cf.rooms.forEach(function(r){role[r.entity]=r.role;});
  const live=rooms.map(function(r){return{entity:r.entity,name:rocHpName(hass,r),role:role[r.entity]||'evaluated',m:rocHcModel(S[r.entity])};}),M=card._hd&&card._hd.m;
  const paused=!!(cf.blocked&&S[cf.blocked.entity]&&S[cf.blocked.entity].state===cf.blocked.state);
  const hd=hgF?{title:rocHpT(lang,'house'),text:''}:rocHdHead(lang,M,live,paused);
  rocHtml(q('[data-hp-h]'),rocHcEsc(hd.title));rocHtml(q('[data-hp-x]'),rocHcEsc(hd.text));
  // the rooms: now, target, status — a tap opens the room's controller
  const rh=live.map(function(r){
    const m=r.m,s=rocHcStatus(lang,m,m.target),d=M&&M.rooms.find(function(x){return x.entity===r.entity;});
    if(hgF&&hgF.kind!=='stuck'&&s.cls==='heat'){s.cls='warn';s.text=rocHgT(lang,'waits');} // 8.3.0: its valve is open, the water is cold
    const sh=d&&r.role!=='passive'&&isFinite(d.share)&&s.cls!=='warn'?rocHdT(lang,'share',{p:Math.round(d.share)}):'';
    return'<button class="hp-room '+s.cls+'" data-hp="room" data-v="'+rocHcEsc(r.entity)+'"><span class="l"><span class="n">'+rocHcEsc(r.name)+'</span>'
      +'<span class="s">'+rocHcEsc(sh?s.text.replace(/ · \d+ %/,'')+', '+sh:s.text)+'</span></span><span class="r"><span class="t">'+rocHcEsc(rocHcFmt(lang,m.cur))+'°</span>'
      +(isFinite(m.target)?'<span class="g">'+rocHcEsc(rocO2T(lang,'target',{t:rocHcFmt(lang,m.target)+'°'}))+'</span>':'')+'</span></button>';
  }).join('');
  rocHtml(q('[data-hp-rooms]'),rh);
  rocHdLoad(card);rocHdPaint(card);
  // the administration: how many findings the settings check has, and the strategy's verdict in a few words
  const adb=q('[data-hp-hm]');
  if(adb){
    // 8.0.3: the full settings check is a badge count here, not a live view — run it at most every 15 s
    const now=Date.now();
    if(card._hpCkN==null||now-(card._hpCkT||0)>=15000){rocAdBoilerLoad(card);card._hpCkT=now;card._hpCkN=rocAdCheck(hass,cAll,lang,null,card._adBz).checks.filter(function(c){return c.lvl==='warn'||c.lvl==='alert';}).length;}
    const n=card._hpCkN,sm=card._stSum; // 8.0.0-beta.3: rocStBadge reads the verdict at most every 30 min
    rocHtml(adb,rocHcEsc(rocHdT(lang,'details'))+(n?'<b>'+n+'</b>':'')+(sm&&sm.short?'<small class="st-'+sm.kind+'">'+rocHcEsc(sm.short)+'</small>':''));
  }
}
// ---- The lights lens, the light controller and the cleaning lens (7.4.0) --------------------------
// Two more lenses on the floor plan (68-heat-house.js has the lens machinery):
//   lights   — the light pools, windows and blinds in front; each label says on (how bright) / off;
//              a tap on a room opens its light controller (L) beside the plan, hold toggles them;
//              the lens's panel: every room's lights, all off.
//   cleaning — vacuums, trails and when each room was cleaned; a tap queues / unqueues the room in
//              AnyVac's shared selection (the same one its own card's dock uses), hold cleans it now;
//              the lens's panel: the vacuums, the mode, the queued rooms, start.
//              7.8.0: with AnyVac the panel shows AnyVac's plan before the start, the running job
//              (stop it; new rooms join it) and the vacuums' roles; without AnyVac it cleans with
//              plain vacuum entities by Home Assistant area (rocCleanStart, below).
// The light controller also opens on its own: {action: lights, entities: [light.a, …] | entity,
// name, room} — the lights of a card room's light_controls when only `room` is given.
const ROC_LC_STR={
  en:{lens_lights:'Lights',lens_cleaning:'Cleaning',on_s:'on',off_s:'off',n_on:'{n} of {m} on',none_on:'All off',all_on:'All on',all_off:'All off',bright:'Brightness',
    warm:'Warm',neutral:'Neutral',cold:'Cold',close:'Close',house_l:'Lights · house',off_q:'Turn off every light on the plan?',rooms:'Rooms',
    house_c:'Cleaning',vacuums:'Vacuums',mode:'Mode',dry:'Vacuum',wet:'Mop',both:'Both',queue:'Rooms to clean',start:'Clean {n} rooms',start1:'Clean 1 room',clear:'Clear',
    nothing:'Tap rooms on the plan or here to queue them',bat:'{n} %',cleaning_in:'cleaning {r}',
    st_charging:'charging',st_cleaning:'cleaning',st_returning:'returning',st_idle:'idle',st_paused:'paused',st_error:'error',st_docked:'docked',st_charging_complete:'charged',
    l_lit:'{n} lit',l_none:'No light on',c_run:'{n} cleaning',c_q:'{n} queued',c_err:'Vacuum error',
    // 7.8.0: AnyVac's plan, the running job, its link; plain vacuums (vacuum.clean_area)
    open_av:'Open AnyVac',open_dash:'Open the vacuums',plan:'Plan',plan_wait:'Planning…',plan_err:'The plan failed: {e}',plan_none:'No vacuum can take: {r}',plan_eta:'about {n} min · done around {t}',
    role_dry:'vacuums',role_wet:'mops',role_both:'vacuums and mops',
    job:'Cleaning now',job_sum:'{d} of {n} done · done around {t}',job_cancel:'Stop the cleaning',job_cancel_q:'Stop the cleaning? The vacuums go back to their docks.',
    add:'Add {n} rooms',add1:'Add 1 room',q_next:'then {r}',q_blocked:'blocked: {r}',q_waits:'waits for {v}',q_idle:'waits',
    v_start:'Start',v_pause:'Pause',v_resume:'Resume',v_dock:'Dock',v_target:'Cleans the queued rooms',
    area_hint:'Give the plan rooms a Home Assistant area (Studio → the room on the plan → Area) and map the vacuum\'s segments to areas in Home Assistant (the vacuum\'s settings → Map vacuum segments to areas).',
    no_area_vac:'None of these vacuums can clean by area (vacuum.clean_area).',err:'Failed: {e}'},
  cs:{lens_lights:'Světla',lens_cleaning:'Úklid',on_s:'zap.',off_s:'vyp.',n_on:'Svítí {n} z {m}',none_on:'Vše zhasnuto',all_on:'Rozsvítit vše',all_off:'Zhasnout vše',bright:'Jas',
    warm:'Teplá',neutral:'Neutrální',cold:'Studená',close:'Zavřít',house_l:'Světla · dům',off_q:'Zhasnout všechna světla na půdorysu?',rooms:'Místnosti',
    house_c:'Úklid',vacuums:'Vysavače',mode:'Režim',dry:'Vysát',wet:'Vytřít',both:'Obojí',queue:'Místnosti k úklidu',start:'Uklidit {n} místnosti',start1:'Uklidit 1 místnost',clear:'Zrušit výběr',
    nothing:'Klepni na místnosti na plánu nebo tady a zařadí se',bat:'{n} %',cleaning_in:'uklízí {r}',
    st_charging:'nabíjí',st_cleaning:'uklízí',st_returning:'vrací se',st_idle:'stojí',st_paused:'pozastaven',st_error:'chyba',st_docked:'v doku',st_charging_complete:'nabito',
    l_lit:'Svítí {n}',l_none:'Nic nesvítí',c_run:'Uklízí {n}',c_q:'Ve frontě {n}',c_err:'Chyba vysavače',
    open_av:'Otevřít AnyVac',open_dash:'Otevřít vysavače',plan:'Plán',plan_wait:'Plánuji…',plan_err:'Plán se nepodařil: {e}',plan_none:'Žádný vysavač nevezme: {r}',plan_eta:'asi {n} min · hotovo kolem {t}',
    role_dry:'vysává',role_wet:'vytírá',role_both:'vysává i vytírá',
    job:'Právě se uklízí',job_sum:'Hotovo {d} z {n} · kolem {t}',job_cancel:'Ukončit úklid',job_cancel_q:'Ukončit úklid? Vysavače se vrátí do doků.',
    add:'Přidat {n} místnosti',add1:'Přidat 1 místnost',q_next:'pak {r}',q_blocked:'blokováno: {r}',q_waits:'čeká na {v}',q_idle:'čeká',
    v_start:'Spustit',v_pause:'Pauza',v_resume:'Pokračovat',v_dock:'Do doku',v_target:'Uklidí místnosti ve frontě',
    area_hint:'Dej místnostem na plánu oblast Home Assistantu (Studio → místnost na plánu → Oblast) a vysavači v Home Assistantu přiřaď segmenty k oblastem (nastavení vysavače → Přiřadit segmenty k oblastem).',
    no_area_vac:'Žádný z vysavačů neumí úklid po oblastech (vacuum.clean_area).',err:'Nepodařilo se: {e}'},
};
function rocLcT(lang,k,v){const t=ROC_LC_STR[lang]||ROC_LC_STR.en;let s=t[k]!=null?t[k]:(ROC_LC_STR.en[k]!=null?ROC_LC_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
// What a light can do, from its supported_color_modes (a switch: on / off only).
function rocLcCaps(st){
  const a=(st&&st.attributes)||{},m=Array.isArray(a.supported_color_modes)?a.supported_color_modes:[];
  const isLight=!!st&&String(st.entity_id||'').indexOf('light.')===0||m.length>0;
  const col=m.some(function(x){return['hs','rgb','rgbw','rgbww','xy'].indexOf(x)>=0;});
  return{dim:isLight&&m.length>0&&!(m.length===1&&m[0]==='onoff'),ct:m.indexOf('color_temp')>=0,col:col,
    kmin:rocHcNum(a.min_color_temp_kelvin)||2200,kmax:rocHcNum(a.max_color_temp_kelvin)||6500};
}
// The lights a `lights` action means, each with the name the user gave it (a card room's
// light_controls), and the room's name.
function rocLcResolve(cAll,a){
  const rooms=Array.isArray(cAll&&cAll.rooms)?cAll.rooms:[];
  let ents=Array.isArray(a.entities)?a.entities.map(function(x){return x&&typeof x==='object'?x.entity:x;}):(a.entity||a.entity_id?[a.entity||a.entity_id]:[]);
  ents=ents.filter(function(x,i,l){return typeof x==='string'&&x&&l.indexOf(x)===i;});
  let room=a.room!=null&&a.room!==''?rooms.find(function(r){return r&&String(r.id)===String(a.room);}):null;
  const lc=function(r){const c=r&&r.light_controls;return c&&Array.isArray(c.entities)?c.entities.map(function(x){return x&&typeof x==='object'?x:{entity:x};}).filter(function(x){return x.entity;}):[];};
  if(!ents.length&&room)ents=lc(room).map(function(x){return x.entity;});
  if(!room&&ents.length)room=rooms.find(function(r){return lc(r).some(function(x){return ents.indexOf(x.entity)>=0;});})||null;
  const names={};lc(room).forEach(function(x){if(x.name)names[x.entity]=x.name;});
  return{entities:ents,names:names,name:a.name||(room&&((room.overview_tile&&room.overview_tile.name)||room.name))||''};
}
const ROC_LC_CSS='.roc-lc-bd{position:absolute;inset:0;z-index:410;background:rgba(0,0,0,.4);}.roc-lc-bd.lc-lite{background:rgba(0,0,0,.12);}'
  +'.roc-lc{position:absolute;z-index:411;top:0;right:0;bottom:0;width:min(380px,92%);box-sizing:border-box;overflow-y:auto;background:var(--card-background-color,#1c1f24);color:var(--primary-text-color,#f2f3f5);border-radius:14px 0 0 14px;box-shadow:0 8px 30px rgba(0,0,0,.5);padding:16px 18px 18px;display:flex;flex-direction:column;gap:14px;font:14px/1.4 var(--paper-font-body1_-_font-family,system-ui,sans-serif);}'
  +'.roc-lc.lc-bottom{top:auto;left:0;width:auto;max-height:88%;border-radius:14px 14px 0 0;}'
  +'.lc-hd{display:flex;align-items:flex-start;gap:10px}.lc-hd>div{flex:1;min-width:0}.lc-room{font-size:18px;font-weight:600}.lc-sum{font-size:13px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.lc-x{background:none;border:0;color:inherit;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:22px;line-height:1}'
  +'.lc-all{min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-weight:600;cursor:pointer}.lc-all.on{background:rgba(255,190,90,.16);border-color:#ffbe5a;color:#ffe0b0}'
  +'.lc-lt{display:flex;flex-direction:column;gap:8px;border-radius:12px;border:1px solid rgba(255,255,255,.1);padding:10px 12px;background:rgba(255,255,255,.03)}'
  +'.lc-lt.on{border-color:color-mix(in srgb,var(--lc-c,#ffbe5a) 60%,transparent);background:color-mix(in srgb,var(--lc-c,#ffbe5a) 10%,transparent)}'
  +'.lc-r1{display:flex;align-items:center;gap:10px}.lc-r1 b{flex:1;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lc-r1 span{font-size:12px;color:var(--secondary-text-color,#9aa3ad);font-variant-numeric:tabular-nums}'
  +'.lc-sw{position:relative;width:46px;height:26px;border-radius:13px;border:0;background:rgba(255,255,255,.18);cursor:pointer;flex:none}.lc-sw::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s ease}'
  +'.lc-sw.on{background:var(--lc-c,#ffbe5a)}.lc-sw.on::after{transform:translateX(20px)}'
  +'.lc-rng{width:100%;margin:0;accent-color:var(--lc-c,#ffbe5a)}'
  +'.lc-chips{display:flex;flex-wrap:wrap;gap:6px}.lc-chips button{min-height:32px;min-width:32px;border-radius:16px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:inherit;font:12px/1 inherit;padding:0 10px;cursor:pointer}'
  +'.lc-chips button.sw{padding:0;width:32px;border-color:rgba(255,255,255,.25)}'
  +'.lc-lbl{font-size:11px;color:var(--secondary-text-color,#9aa3ad);margin-bottom:-8px}'
  +'.roc-lc button:focus-visible,.roc-lc input:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}';
const ROC_LC_COLORS=[[255,183,107],[255,110,80],[255,60,120],[170,90,255],[70,140,255],[60,220,160]];
function rocLcOpen(card,a){
  if(!card||!card._hass||!a)return;
  const R=rocLcResolve(card._config,a);if(!R.entities.length)return;
  rocLcClose(card);if(card._heat)rocHcClose(card);if(card._hp)rocHpClose(card);if(card._xp)rocXpClose(card);if(card._hs)rocHsClose(card);if(card._ad)rocAdClose(card);
  card._lc={ents:R.entities,names:R.names,name:R.name};
  if(!card._lcKey){card._lcKey=function(e){if(e.key==='Escape'&&card._lc)rocLcClose(card);};document.addEventListener('keydown',card._lcKey);}
  rocLcMount(card);rocLcUpdate(card);
  if(card._fpInst&&card._fpInst.setFocus)card._fpInst.setFocus(R.entities[0]);
}
function rocLcClose(card){
  const L=card&&card._lc;if(!L)return;
  if(L.el&&L.el.parentNode)L.el.parentNode.removeChild(L.el);
  if(L.bd&&L.bd.parentNode)L.bd.parentNode.removeChild(L.bd);
  card._lc=null;
  if(card._fpInst&&card._fpInst.setFocus)card._fpInst.setFocus('');
  if(card._lcKey){document.removeEventListener('keydown',card._lcKey);card._lcKey=null;}
}
function rocLcCall(card,d,s,data){try{const p=card._hass.callService(d,s,data);if(p&&p.catch)p.catch(function(e){console.warn('[room-overlay-card] lights',e);});}catch(e){console.warn('[room-overlay-card] lights',e);}}
function rocLcOn(card,ids,data){
  const L=ids.filter(function(x){return x.indexOf('light.')===0;}),O=ids.filter(function(x){return x.indexOf('light.')!==0;});
  if(L.length)rocLcCall(card,'light','turn_on',Object.assign({entity_id:L.length===1?L[0]:L},data||{}));
  if(O.length&&!data)rocLcCall(card,'homeassistant','turn_on',{entity_id:O.length===1?O[0]:O});
}
function rocLcOff(card,ids){if(ids.length)rocLcCall(card,'homeassistant','turn_off',{entity_id:ids.length===1?ids[0]:ids});}
function rocLcMount(card){
  const L=card._lc,sr=card.shadowRoot,wrap=sr&&sr.querySelector('.wrap');if(!wrap)return;
  const lang=rocHcLang(card._hass);
  const bd=document.createElement('div');bd.className='roc-lc-bd'+(card._fpActive?' lc-lite':'');bd.addEventListener('click',function(){rocLcClose(card);});
  const el=document.createElement('div');el.className='roc-lc'+(wrap.clientWidth&&wrap.clientWidth<600?' lc-bottom':'');
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  el.innerHTML='<style>'+ROC_LC_CSS+'</style><div class="lc-hd"><div><div class="lc-room" data-lc-name></div><div class="lc-sum" data-lc-sum></div></div><button class="lc-x" data-lc="close" aria-label="'+rocHcEsc(rocLcT(lang,'close'))+'">×</button></div>'
    +'<button class="lc-all" data-lc="all"></button><div data-lc-mw><div class="lc-lbl">'+rocHcEsc(rocLcT(lang,'bright'))+'</div><input class="lc-rng" type="range" min="1" max="100" step="1" data-lc-master aria-label="'+rocHcEsc(rocLcT(lang,'bright'))+'" style="margin-top:12px"></div>'
    +'<div data-lc-list style="display:flex;flex-direction:column;gap:8px"></div>';
  el.addEventListener('click',function(e){
    const b=e.target.closest&&e.target.closest('[data-lc]');if(!b)return;
    const k=b.getAttribute('data-lc'),id=b.getAttribute('data-e'),S=card._hass.states;
    if(k==='close')rocLcClose(card);
    else if(k==='all'){const on=L.ents.some(function(x){return S[x]&&S[x].state==='on';});if(on)rocLcOff(card,L.ents);else rocLcOn(card,L.ents);}
    else if(k==='sw'){if(S[id]&&S[id].state==='on')rocLcOff(card,[id]);else rocLcOn(card,[id]);}
    else if(k==='ct')rocLcOn(card,[id],{color_temp_kelvin:+b.getAttribute('data-v')});
    else if(k==='rgb')rocLcOn(card,[id],{rgb_color:b.getAttribute('data-v').split(',').map(Number)});
  });
  // sliders send on release (change), the label follows while dragging
  // 7.4.2: a slider being dragged keeps its place; the row's % follows it; when it is let go the
  // panel follows the light again (it used to wait until the panel was opened anew — the slider kept
  // the focus, and a focused slider blocked every update)
  el.addEventListener('pointerdown',function(e){if(e.target&&e.target.matches&&e.target.matches('input[type=range]'))L.drag=true;});
  const endDrag=function(){if(!L.drag)return;L.drag=false;setTimeout(function(){if(card._lc===L)rocLcUpdate(card);},0);};
  el.addEventListener('pointerup',endDrag);el.addEventListener('pointercancel',endDrag);
  el.addEventListener('input',function(e){
    const t=e.target;if(!t||!t.matches||!t.matches('[data-lc-bri]'))return;
    const sp=t.closest('.lc-lt')&&t.closest('.lc-lt').querySelector('.lc-r1 span');if(sp)sp.textContent=t.value+' %';
  });
  el.addEventListener('change',function(e){
    const t=e.target;if(!t||!t.matches)return;
    L.drag=false;
    if(t.matches('[data-lc-bri]')){L.pend[t.getAttribute('data-e')]={v:+t.value,at:Date.now()};setTimeout(function(){if(card._lc===L){L.sig='';rocLcUpdate(card);}},5100);} // the light never answered: show what it says
    if(t.matches('[data-lc-master]')){const S=card._hass.states,on=L.ents.filter(function(x){return S[x]&&S[x].state==='on'&&rocLcCaps(S[x]).dim;});rocLcOn(card,on.length?on:L.ents.filter(function(x){return rocLcCaps(S[x]).dim;}),{brightness_pct:+t.value});}
    else if(t.matches('[data-lc-bri]'))rocLcOn(card,[t.getAttribute('data-e')],{brightness_pct:+t.value});
    L.sig='';rocLcUpdate(card); // the row shows the sent level until the light reports
  });
  rocPanelAttach(card,wrap,bd,el); // 7.9.3: pinned to the screen in portrait
  L.el=el;L.bd=bd;L.lang=lang;L.sig='';L.drag=false;L.pend=L.pend||{};
  const x=el.querySelector('[data-lc="close"]');if(x)try{x.focus();}catch(_){}
}
function rocLcUpdate(card){
  const L=card._lc;if(!L)return;
  if(!L.el||!L.el.isConnected){const sr=card.shadowRoot;if(sr&&sr.querySelector('.wrap')){L.el=null;rocLcMount(card);}if(!L.el)return;}
  const S=card._hass.states,lang=L.lang,el=L.el,q=function(s){return el.querySelector(s);};
  const on=L.ents.filter(function(x){return S[x]&&S[x].state==='on';});
  q('[data-lc-name]').textContent=L.name||((S[L.ents[0]]&&S[L.ents[0]].attributes.friendly_name)||L.ents[0]);
  el.setAttribute('aria-label',q('[data-lc-name]').textContent);
  q('[data-lc-sum]').textContent=on.length?rocLcT(lang,'n_on',{n:on.length,m:L.ents.length}):rocLcT(lang,'none_on');
  const all=q('[data-lc="all"]');all.textContent=rocLcT(lang,on.length?'all_off':'all_on');all.classList.toggle('on',!!on.length);
  const dims=L.ents.filter(function(x){return rocLcCaps(S[x]).dim;});
  q('[data-lc-mw]').style.display=dims.length>1?'':'none';
  const mr=q('[data-lc-master]');
  if(mr&&!L.drag){const b=on.map(function(x){return rocHcNum(S[x].attributes.brightness);}).filter(isFinite);mr.value=String(b.length?Math.round(Math.max.apply(null,b)/2.55):100);}
  // the rows are rebuilt only when something they show changed (a slider being dragged keeps its place)
  const sig=JSON.stringify(L.ents.map(function(x){const s=S[x];return s?[s.state,s.attributes.brightness,s.attributes.rgb_color,s.attributes.color_temp_kelvin,s.attributes.supported_color_modes]:null;}));
  if(L.drag)return; // not under the finger; the drag's end brings it up to date
  // a value just sent is shown until the light reports it (or 5 s pass)
  const now=Date.now(),pv=function(id,real){const p=L.pend[id];if(!p)return real;if(now-p.at>5000||(isFinite(real)&&Math.abs(real-p.v)<=1)){delete L.pend[id];return real;}return p.v;};
  const psig=JSON.stringify(L.pend);
  if(sig+psig===L.sig)return;L.sig=sig+psig;
  const act=card.shadowRoot.activeElement,refocus=act&&el.contains(act)&&act.getAttribute?[act.getAttribute('data-e'),act.hasAttribute('data-lc-bri')?'[data-lc-bri]':'[data-lc="sw"]']:null;
  q('[data-lc-list]').innerHTML=L.ents.map(function(id){
    const s=S[id],a=(s&&s.attributes)||{},c=rocLcCaps(s),isOn=!!s&&s.state==='on';
    const bri=rocHcNum(a.brightness),pct=pv(id,isFinite(bri)?Math.max(1,Math.round(bri/2.55)):(isOn?100:0));
    const rgb=Array.isArray(a.rgb_color)?a.rgb_color:null,col=isOn?(rgb?'rgb('+rgb.join(',')+')':'#ffbe5a'):'#ffbe5a';
    const nm=L.names[id]||a.friendly_name||id;
    let h='<div class="lc-lt'+(isOn?' on':'')+'" style="--lc-c:'+col+'"><div class="lc-r1"><b>'+rocHcEsc(nm)+'</b><span>'+rocHcEsc(s?(isOn?(c.dim?pct+' %':rocLcT(lang,'on_s')):rocLcT(lang,'off_s')):'—')+'</span>'
      +'<button class="lc-sw'+(isOn?' on':'')+'" data-lc="sw" data-e="'+rocHcEsc(id)+'" role="switch" aria-checked="'+isOn+'" aria-label="'+rocHcEsc(nm)+'"></button></div>';
    if(c.dim)h+='<input class="lc-rng" type="range" min="1" max="100" step="1" value="'+(pct||1)+'" data-lc-bri data-e="'+rocHcEsc(id)+'" aria-label="'+rocHcEsc(nm+' · '+rocLcT(lang,'bright'))+'">';
    if(c.ct||c.col){
      h+='<div class="lc-chips">';
      if(c.ct)[['warm',2700],['neutral',4000],['cold',6000]].forEach(function(t){const k=Math.max(c.kmin,Math.min(c.kmax,t[1]));h+='<button data-lc="ct" data-e="'+rocHcEsc(id)+'" data-v="'+k+'">'+rocHcEsc(rocLcT(lang,t[0]))+'</button>';});
      if(c.col)ROC_LC_COLORS.forEach(function(v){h+='<button class="sw" data-lc="rgb" data-e="'+rocHcEsc(id)+'" data-v="'+v.join(',')+'" style="background:rgb('+v.join(',')+')" aria-label="rgb('+v.join(',')+')"></button>';});
      h+='</div>';
    }
    return h+'</div>';
  }).join('');
  // the keyboard keeps its place across the rebuild
  if(refocus&&refocus[0]){const n=[].slice.call(el.querySelectorAll(refocus[1])).find(function(x){return x.getAttribute('data-e')===refocus[0];});if(n)try{n.focus();}catch(_){}}
}
// ---- the lights lens's panel: every plan room's lights ----
function rocFpPlanRooms(cAll,def){
  const rooms=Array.isArray(cAll&&cAll.rooms)?cAll.rooms:[];
  return(def&&Array.isArray(def.rooms)?def.rooms:[]).filter(function(r){return r&&typeof r==='object';}).map(function(r){
    const cr=r.room!=null?rooms.find(function(x){return x&&String(x.id)===String(r.room);}):null;
    const L=(Array.isArray(r.lights)?r.lights:(r.lights?[r.lights]:[])).map(function(x){return x&&typeof x==='object'?String(x.entity||''):String(x);}).filter(Boolean);
    return{cfg:r,card:cr,name:r.name||(cr&&cr.overview_tile&&cr.overview_tile.name)||(cr&&cr.name)||r.room||'',lights:L};
  });
}
const ROC_XP_CSS=ROC_HP_CSS.replace(/roc-hp/g,'roc-xp').replace(/hp-/g,'xp-')
  +'.xp-room.lit{border-color:rgba(255,190,90,.6);background:rgba(255,190,90,.08)}.xp-room.lit .s i{background:#ffbe5a;box-shadow:0 0 6px #ffbe5a}'
  +'.xp-room.q{border-color:#03a9f4;background:rgba(3,169,244,.1)}.xp-room.q .s i{background:#03a9f4}'
  +'.xp-go{min-height:44px;border-radius:12px;border:0;background:var(--primary-color,#03a9f4);color:#fff;font:inherit;font-weight:600;cursor:pointer;flex:1}.xp-go:disabled{opacity:.4;cursor:default}'
  +'.xp-sec{min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:none;color:inherit;font:inherit;cursor:pointer;padding:0 16px}'
  +'.xp-acts{display:flex;gap:8px}.xp-vac{display:flex;align-items:center;gap:10px;font-size:13px}.xp-vac i{width:10px;height:10px;border-radius:50%;flex:none;background:#7d8590}.xp-vac b{font-weight:600}.xp-vac span{color:var(--secondary-text-color,#9aa3ad)}.xp-vac.err span{color:var(--roc-alert-c,#ff7a6e)}'
  +'.xp-hint{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}'
  // 7.8.0: the AnyVac link, the vacuums' role and buttons, the job, warnings
  +'.xp-open{display:inline-flex;align-items:center;gap:6px;min-height:36px;margin-left:auto;margin-right:4px;padding:0 12px;border-radius:18px;border:1px solid rgba(255,255,255,.16);background:none;color:inherit;font:inherit;font-size:13px;cursor:pointer}.xp-open ha-icon{--mdc-icon-size:18px}'
  +'.xp-vac{min-height:28px}.xp-vac span{flex:1;min-width:0}.xp-role{font-style:normal;font-size:11px;padding:2px 8px;border-radius:10px;background:rgba(255,255,255,.08);color:var(--secondary-text-color,#9aa3ad);white-space:nowrap}'
  +'.xp-vbs{display:flex;gap:6px;flex:none!important}.xp-vb{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:none;color:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}.xp-vb:disabled{opacity:.35;cursor:default}.xp-vb ha-icon{--mdc-icon-size:20px}'
  +'.xp-vac.pick{cursor:pointer;border-radius:10px;padding:2px 6px;margin:0 -6px;border:1px solid transparent}.xp-vac.pick.on{border-color:#03a9f4;background:rgba(3,169,244,.08)}'
  +'.xp-job{font-size:13px}.xp-hint.warn{color:var(--roc-alert-c,#ff7a6e)}.xp-stop{flex:1;border-color:rgba(255,122,110,.5)}'
  +'.roc-xp button:focus-visible,.roc-xp .xp-vac.pick:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}';
// one bottom panel at a time for the lights and cleaning lenses (the house panel has its own)
function rocXpOpen(card,kind){
  if(!card||!card._hass)return;
  rocXpClose(card);if(card._hp)rocHpClose(card);if(card._heat)rocHcClose(card);if(card._lc)rocLcClose(card);if(card._hs)rocHsClose(card);if(card._ad)rocAdClose(card);
  const sr=card.shadowRoot,wrap=sr&&sr.querySelector('.wrap');if(!wrap)return;
  const lang=rocHcLang(card._hass),T=function(k,v){return rocHcEsc(rocLcT(lang,k,v));};
  const bd=document.createElement('div');bd.className='roc-xp-bd';bd.addEventListener('click',function(){rocXpClose(card);});
  const el=document.createElement('div');el.className='roc-xp';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  const ttl=kind==='lights'?T('house_l'):T('house_c');el.setAttribute('aria-label',kind==='lights'?rocLcT(lang,'house_l'):rocLcT(lang,'house_c'));
  // 7.8.0: the cleaning panel links to the vacuums' own dashboard (floorplan.clean_dashboard)
  const def0=rocFpCfgAny(card._config,card._roomIdx)||{},dash=kind==='cleaning'&&typeof def0.clean_dashboard==='string'&&def0.clean_dashboard.trim()?def0.clean_dashboard.trim():'';
  const openT=dash?T(rocCleanKind(card,def0)==='anyvac'?'open_av':'open_dash'):'';
  el.innerHTML='<style>'+ROC_XP_CSS+'</style><div class="xp-hd"><h3>'+ttl+'</h3>'+(dash?'<button class="xp-open" data-xp="open" title="'+openT+'"><ha-icon icon="mdi:open-in-new"></ha-icon><span>'+openT+'</span></button>':'')
    +'<button class="xp-x" data-xp="close" aria-label="'+T('close')+'">×</button></div><div data-xp-body style="display:flex;flex-direction:column;gap:14px"></div>';
  // a vacuum row that picks who cleans the queue is a radio: Enter / Space choose it
  el.addEventListener('keydown',function(e){const t=e.target;if((e.key==='Enter'||e.key===' ')&&t&&t.getAttribute&&t.getAttribute('data-xp')==='vtarget'){e.preventDefault();t.click();}});
  el.addEventListener('click',function(e){
    const b=e.target.closest&&e.target.closest('[data-xp]');if(!b)return;
    const k=b.getAttribute('data-xp'),P=card._xp;if(!P)return;
    if(k==='close')rocXpClose(card);
    else if(k==='alloff'){const ids=P.lit||[];card._confirm(rocLcT(lang,'off_q')).then(function(ok){if(ok)rocLcOff(card,ids);});}
    else if(k==='lroom'){const i=+b.getAttribute('data-v'),r=P.rooms[i];rocXpClose(card);if(r)rocLcOpen(card,{entities:r.lights,name:r.name,room:r.card&&r.card.id});}
    else if(k==='mode'){P.mode=b.getAttribute('data-v');P.sig='';rocXpUpdate(card);}
    else{
      // the cleaning panel (7.8.0: plain vacuums, AnyVac's job, the link)
      const dv=rocFpCfgAny(card._config,card._roomIdx)||{},plainK=rocCleanKind(card,dv)==='plain',e=b.getAttribute('data-e');
      P.err='';
      if(k==='q')rocCleanCall(card,'anyvac','select_rooms',{rooms:[b.getAttribute('data-v')],mode:'toggle'});
      else if(k==='pq')rocCleanToggle(card,b.getAttribute('data-v'));
      else if(k==='clear'){if(plainK){card._cleanSel=[];rocCleanRefresh(card);}else rocCleanCall(card,'anyvac','select_rooms',{rooms:[],mode:'clear'});}
      else if(k==='go'&&P.sel&&P.sel.length)rocCleanStart(card,plainK?{areas:P.sel.slice()}:{rooms:P.sel.slice(),mode:P.mode});
      else if(k==='cancel')card._confirm(rocLcT(lang,'job_cancel_q')).then(function(ok){if(ok)rocCleanCall(card,'anyvac','cancel',{});});
      else if(k==='open'){const u=String(dv.clean_dashboard||'');rocXpClose(card);if(u)card._execAct(/^https?:/i.test(u)?{action:'url',url_path:u}:{action:'navigate',navigation_path:u});}
      else if(k==='vtarget'&&e){card._cleanVac=e;P.sig='';rocXpUpdate(card);}
      else if(k==='vstart'&&e)rocCleanCall(card,'vacuum','start',{},{entity_id:e});
      else if(k==='vpause'&&e)rocCleanCall(card,'vacuum','pause',{},{entity_id:e});
      else if(k==='vdock'&&e)rocCleanCall(card,'vacuum','return_to_base',{},{entity_id:e});
    }
  });
  rocPanelAttach(card,wrap,bd,el); // 7.9.3: pinned to the screen in portrait
  const def=rocFpCfgAny(card._config,card._roomIdx)||{};
  card._xp={kind:kind,el:el,bd:bd,lang:lang,sig:'',mode:['dry','wet','both'].indexOf(def.clean_mode)>=0?def.clean_mode:'dry'};
  if(!card._xpKey){card._xpKey=function(e){if(e.key==='Escape'&&card._xp)rocXpClose(card);};document.addEventListener('keydown',card._xpKey);}
  rocXpUpdate(card);
  const x=el.querySelector('[data-xp="close"]');if(x)try{x.focus();}catch(_){}
}
function rocXpClose(card){
  const P=card&&card._xp;if(!P)return;
  if(P.el&&P.el.parentNode)P.el.parentNode.removeChild(P.el);
  if(P.bd&&P.bd.parentNode)P.bd.parentNode.removeChild(P.bd);
  clearTimeout(P.planT);
  card._xp=null;
  if(card._xpKey){document.removeEventListener('keydown',card._xpKey);card._xpKey=null;}
}
// ---- 7.8.0: cleaning with AnyVac, or with plain vacuum entities -------------------------------
// With AnyVac (its map sensors) every clean goes through AnyVac's planner: the card sends the
// rooms and the mode, AnyVac picks the vacuums by their roles (AnyVac 1.66), shows its plan and
// runs the job. While a job runs, new rooms join it (anyvac.edit_job) — a second anyvac.clean
// would replace the job. Without AnyVac, `floorplan.vacuums` may list plain `vacuum.*` entities:
// a room cleans by its Home Assistant area (vacuum.clean_area, the segment-to-area mapping lives
// in the vacuum's settings in HA), and each vacuum has start / pause / dock.
const ROC_VAC_F={pause:4,home:16,start:8192,area:16384};
function rocVacHas(st,f){return!!st&&((Number(st.attributes&&st.attributes.supported_features)||0)&ROC_VAC_F[f])!==0;}
// the plain vacuum entities of a plan (floorplan.vacuums entries in the vacuum domain)
function rocPlainVacs(def){
  const l=def&&Array.isArray(def.vacuums)?def.vacuums:[];
  return l.map(function(x){return x&&typeof x==='object'?x.entity:x;}).filter(function(x,i,a){return typeof x==='string'&&x.indexOf('vacuum.')===0&&a.indexOf(x)===i;});
}
// how this plan cleans: 'anyvac' (its AnyVac maps), 'plain' (vacuum entities only) or ''
function rocCleanKind(card,def){return rocAvSensors(card,def).length?'anyvac':(rocPlainVacs(def).length?'plain':'');}
// The Home Assistant area of a plan room: its own `area`; else the area of its name, or of its card
// room (that room's area_match, name, id) — an area's name, alias or id, diacritics and case do not
// matter ("Ložnice" = "loznice"). '' when none fits.
function rocNorm(s){return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function rocCleanArea(hass,cfg,name,cAll){
  if(cfg&&typeof cfg.area==='string'&&cfg.area.trim())return cfg.area.trim();
  const rooms=cAll&&Array.isArray(cAll.rooms)?cAll.rooms:[];
  const cr=cfg&&cfg.room!=null&&cfg.room!==''?rooms.find(function(r){return r&&String(r.id)===String(cfg.room);}):null;
  const A=(hass&&hass.areas)||{},want=[cfg&&cfg.name,name].concat(cr?rocAsArr(cr.area_match).concat([cr.name,cr.id]):[]).filter(function(x){return x!=null&&x!=='';}).map(rocNorm).filter(Boolean);
  if(!want.length)return'';
  for(const id in A){
    const a=A[id]||{},names=[a.name,id.replace(/_/g,' ')].concat(Array.isArray(a.aliases)?a.aliases:[]).map(rocNorm);
    if(names.some(function(n){return n&&want.indexOf(n)>=0;}))return id;
  }
  return'';
}
function rocAreaName(hass,id){const a=hass&&hass.areas&&hass.areas[id];return(a&&a.name)||id;}
// a vacuum's battery: its own attribute, else the battery sensor of its device
const ROC_BAT_CACHE=new WeakMap();
function rocVacBattery(hass,id){
  const S=(hass&&hass.states)||{},st=S[id],a=st&&st.attributes;
  if(a&&isFinite(rocHcNum(a.battery_level)))return rocHcNum(a.battery_level);
  const E=hass&&hass.entities;if(!E||typeof E!=='object')return NaN;
  let m=ROC_BAT_CACHE.get(E);if(!m){m={};ROC_BAT_CACHE.set(E,m);}
  if(!(id in m)){
    const dev=E[id]&&E[id].device_id;m[id]='';
    if(dev)for(const x in E){if(x.indexOf('sensor.')===0&&E[x]&&E[x].device_id===dev&&S[x]&&S[x].attributes&&S[x].attributes.device_class==='battery'){m[id]=x;break;}}
  }
  const b=m[id]&&S[m[id]];return b?rocHcNum(b.state):NaN;
}
// The vacuum entity of an AnyVac map sensor: the device whose identifiers carry the map's duid
const ROC_DUID_CACHE=new WeakMap();
function rocAvVacOf(hass,sensorId){
  const S=(hass&&hass.states)||{},a=S[sensorId]&&S[sensorId].attributes,duid=a&&a.duid?String(a.duid):'';
  const E=hass&&hass.entities,D=hass&&hass.devices;if(!duid||!E||!D)return'';
  let m=ROC_DUID_CACHE.get(E);
  if(!m){
    m={};ROC_DUID_CACHE.set(E,m);
    for(const x in E){
      if(x.indexOf('vacuum.')!==0||!E[x]||!E[x].device_id)continue;
      const d=D[E[x].device_id],ids=d&&Array.isArray(d.identifiers)?d.identifiers:[];
      ids.forEach(function(p){if(Array.isArray(p)&&p[1]!=null&&!(String(p[1]) in m))m[String(p[1])]=x;});
    }
  }
  return m[duid]||'';
}
// the running AnyVac job (job_progress v2), from any of the plan's maps; null when none
function rocAvJob(S,ids){for(const id of ids){const a=S[id]&&S[id].attributes,j=a&&a.job_progress;if(j&&j.active)return j;}return null;}
// a clock time `min` minutes from now
function rocAtTime(lang,min){const d=new Date(Date.now()+min*60000);try{return d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}));}catch(_){return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');}}
function rocIsoTime(lang,iso){const t=Date.parse(iso);return isFinite(t)?rocAtTime(lang,(t-Date.now())/60000):'';}
function rocVacName(S,id){return String((S[id]&&S[id].attributes&&S[id].attributes.friendly_name)||id);}
function rocCleanCall(card,d,s,data,target){
  const P=card._xp;
  try{
    const pr=card._hass.callService(d,s,data,target);
    if(pr&&pr.catch)pr.catch(function(e){console.warn('[room-overlay-card] '+d+'.'+s,e);if(card._xp===P&&P){P.err=String((e&&e.message)||e);P.sig='';rocXpUpdate(card);}});
  }catch(e){console.warn('[room-overlay-card] '+d+'.'+s,e);}
}
// "clean these rooms": AnyVac's planner (into the running job, if one runs), else vacuum.clean_area
// on the plan's vacuum that can (the one chosen in the panel first)
function rocCleanStart(card,o){
  const def=rocFpCfgAny(card._config,card._roomIdx)||{},S=card._hass.states;
  if(rocCleanKind(card,def)==='anyvac'){
    const rooms=(o.rooms||[]).map(String).filter(Boolean);if(!rooms.length)return;
    const md=['dry','wet','both'].indexOf(o.mode)>=0?o.mode:(['dry','wet','both'].indexOf(def.clean_mode)>=0?def.clean_mode:'dry');
    if(rocAvJob(S,rocAvSensors(card,def)))rocCleanCall(card,'anyvac','edit_job',{add:rooms,mode:md});
    else rocCleanCall(card,'anyvac','clean',{rooms:rooms,mode:md});
    return;
  }
  const areas=(o.areas||[]).map(String).filter(Boolean);if(!areas.length)return;
  const vac=rocPlainTarget(card,def);if(!vac)return;
  rocCleanCall(card,'vacuum','clean_area',{cleaning_area_id:areas},{entity_id:vac});
  card._cleanSel=(card._cleanSel||[]).filter(function(x){return areas.indexOf(x)<0;});
  rocCleanRefresh(card);
}
// the plain vacuum that cleans areas: the one chosen in the panel, else the first that can
function rocPlainTarget(card,def){
  const S=(card._hass&&card._hass.states)||{},l=rocPlainVacs(def).filter(function(id){return rocVacHas(S[id],'area');});
  return card._cleanVac&&l.indexOf(card._cleanVac)>=0?card._cleanVac:(l[0]||'');
}
// the card's own queue of areas (plain vacuums; AnyVac keeps its shared selection itself)
function rocCleanToggle(card,area){
  if(!area)return;
  const l=(card._cleanSel||[]).slice(),i=l.indexOf(area);
  if(i>=0)l.splice(i,1);else l.push(area);
  card._cleanSel=l;rocCleanRefresh(card);
}
function rocCleanRefresh(card){
  if(card._fpInst&&card._fpInst.setHass)try{card._fpInst.setHass(card._hass);}catch(_){}
  if(card._xp){card._xp.sig='';rocXpUpdate(card);}
  try{rocFpDockUpdate(card);}catch(_){}
  try{if(card._ovActive)rocOvLensUpdate(card);}catch(_){} // 7.9.0
}
// {action: clean-now | clean-queue} from the floor plan (7.8.0)
function rocCleanExec(card,a){
  if(a.action==='clean-queue')rocCleanToggle(card,a.area?String(a.area):'');
  else rocCleanStart(card,{rooms:a.rooms,areas:a.areas,mode:a.mode});
}
// What the floor plan asks the card about cleaning (passed to the view as `clean`)
function rocCleanHooks(card,def){
  return{
    plain:function(){return rocCleanKind(card,rocFpCfgAny(card._config,card._roomIdx)||def||{})==='plain';},
    area:function(cfg,name){return rocCleanArea(card._hass,cfg,name,card._config);},
    sel:function(){return(card._cleanSel||[]).slice();}
  };
}
// AnyVac's plan for the queue (anyvac.plan, a response-only service), fetched when the queue,
// the mode or a vacuum's role changes; the panel shows who vacuums and mops what, and when done
function rocAvPlanFetch(card,P,rooms,mode,roles){
  const sig=JSON.stringify([rooms.slice().sort(),mode,roles]);
  if(P.planSig===sig)return;
  P.planSig=sig;P.plan=null;P.planErr='';clearTimeout(P.planT);
  if(!rooms.length)return;
  P.planT=setTimeout(function(){
    const h=card._hass;if(!h||card._xp!==P)return;
    let pr;try{pr=h.callService('anyvac','plan',{rooms:rooms,mode:mode},undefined,false,true);}catch(e){pr=Promise.reject(e);}
    Promise.resolve(pr).then(function(r){
      if(card._xp!==P||P.planSig!==sig)return;
      const res=r&&r.response;P.plan=res&&res.plan&&typeof res.plan==='object'?res.plan:{};P.sig='';rocXpUpdate(card);
    },function(e){if(card._xp!==P||P.planSig!==sig)return;P.planErr=String((e&&e.message)||e);P.sig='';rocXpUpdate(card);});
  },350);
}
// AnyVac: the map sensors of the plan and the shared selection (room names on the map)
function rocAvSensors(card,def){return typeof card._sigAnyvac==='function'?card._sigAnyvac(def||{}):[];}
function rocAvSel(S,ids){for(const id of ids){const a=S[id]&&S[id].attributes;if(a&&Array.isArray(a.selected_rooms))return a.selected_rooms.map(function(x){return String(x&&typeof x==='object'?x.name:x);});}return[];}
function rocAvRoom(S,ids,key){for(const id of ids){const a=S[id]&&S[id].attributes;const x=a&&Array.isArray(a.rooms)?a.rooms.find(function(q){return q&&String(q.home_room_id||'')===String(key);}):null;if(x)return x;}return null;}
function rocAvName(st,id){return String((st&&st.attributes&&st.attributes.friendly_name)||id).replace(/\s*-?\s*AnyVac Map$/i,'').trim()||id;}
function rocXpUpdate(card){
  const P=card._xp;if(!P)return;
  if(!P.el.isConnected){rocXpClose(card);return;}
  const S=card._hass.states,lang=P.lang,T=function(k,v){return rocHcEsc(rocLcT(lang,k,v));};
  const def=rocFpCfgAny(card._config,card._roomIdx)||{};
  const rooms=P.rooms=rocFpPlanRooms(card._config,def);
  let h='';
  if(P.kind==='lights'){
    const lit=[];
    const cells=rooms.map(function(r,i){
      if(!r.lights.length)return'';
      const on=r.lights.filter(function(x){return S[x]&&S[x].state==='on';});on.forEach(function(x){lit.push(x);});
      const b=on.map(function(x){return rocHcNum(S[x].attributes.brightness);}).filter(isFinite);
      return'<button class="xp-room'+(on.length?' lit':'')+'" data-xp="lroom" data-v="'+i+'"><span class="n">'+rocHcEsc(r.name)+'</span>'
        +'<span class="t">'+on.length+'<small>/ '+r.lights.length+'</small></span>'
        +'<span class="s"><i></i>'+rocHcEsc(on.length?rocLcT(lang,'n_on',{n:on.length,m:r.lights.length})+(b.length?' · '+Math.round(Math.max.apply(null,b)/2.55)+' %':''):rocLcT(lang,'none_on'))+'</span></button>';
    }).join('');
    P.lit=lit;
    h='<div class="xp-acts"><button class="xp-go" data-xp="alloff"'+(lit.length?'':' disabled')+'>'+T('all_off')+'</button></div>'
      +'<div class="xp-lbl">'+T('rooms')+'</div><div class="xp-rooms">'+cells+'</div>';
  }else h=rocXpCleanBody(card,P,def,rooms);
  if(h!==P.sig){P.el.querySelector('[data-xp-body]').innerHTML=h;P.sig=h;}
}
// The cleaning lens's panel (7.4.0; 7.8.0: AnyVac's plan and job, plain vacuums, the AnyVac link)
function rocXpCleanBody(card,P,def,rooms){
  const S=card._hass.states,lang=P.lang,T=function(k,v){return rocHcEsc(rocLcT(lang,k,v));};
  const kind=rocCleanKind(card,def),ids=rocAvSensors(card,def),plain=rocPlainVacs(def);
  const vc=Array.isArray(def.vacuums)?def.vacuums:[];
  const colorOf=function(id){const e=vc.find(function(x){return x&&typeof x==='object'&&x.entity===id;})||{};return e.color||(card._fpInst&&card._fpInst._vacColors?card._fpInst._vacColors(id).robot:'');};
  const stTxt=function(ss){let t=ss?rocLcT(lang,'st_'+String(ss).replace(/[^a-z_]/gi,'_').toLowerCase()):'';if(t.indexOf('st_')===0)t=String(ss);return t;};
  const ago=function(t){const ms=Date.now()-Date.parse(t);if(!isFinite(ms)||ms<0)return'';const m=Math.round(ms/60000);return m<60?Math.max(1,m)+' min':(m<2880?Math.round(m/60)+' h':Math.round(m/1440)+' d');};
  const job=kind==='anyvac'?rocAvJob(S,ids):null;
  let h='';
  // the vacuums: AnyVac's (state, battery, role) and plain ones (state, battery, start / pause / dock)
  const avRows=ids.map(function(id){
    const st=S[id],a=(st&&st.attributes)||{};
    const err=a.vacuum_error||(a.dock_status&&a.dock_status.dock_error)||'';
    let txt=stTxt(a.status_state);
    if(a.in_cleaning&&a.vacuum_room_name)txt=rocLcT(lang,'cleaning_in',{r:a.vacuum_room_name});
    const bat=rocHcNum(a.battery),re=a.role_effective&&typeof a.role_effective==='object'?a.role_effective:null;
    const role=re?(re.dry&&re.wet?'role_both':(re.wet?'role_wet':(re.dry?'role_dry':''))):'';
    const col=colorOf(id);
    return'<div class="xp-vac'+(err?' err':'')+'"><i style="'+(col?'background:'+rocHcEsc(col):'')+'"></i><b>'+rocHcEsc(rocAvName(st,id))+'</b><span>'+rocHcEsc([err?String(err):txt,isFinite(bat)?rocLcT(lang,'bat',{n:Math.round(bat)}):''].filter(Boolean).join(' · '))+'</span>'
      +(role?'<em class="xp-role">'+T(role)+'</em>':'')+'</div>';
  });
  const tgt=kind==='plain'?rocPlainTarget(card,def):'';
  const areaVacs=plain.filter(function(id){return rocVacHas(S[id],'area');});
  const plRows=plain.map(function(id){
    const st=S[id],s=st?st.state:'';
    const bat=rocVacBattery(card._hass,id),col=colorOf(id),run=s==='cleaning',err=s==='error';
    const btn=function(k,ic,lab,dis){return'<button class="xp-vb" data-xp="'+k+'" data-e="'+rocHcEsc(id)+'" aria-label="'+T(lab)+'" title="'+T(lab)+'"'+(dis?' disabled':'')+'><ha-icon icon="'+ic+'"></ha-icon></button>';};
    let b='';
    if(run&&rocVacHas(st,'pause'))b+=btn('vpause','mdi:pause','v_pause');
    else if(rocVacHas(st,'start'))b+=btn('vstart','mdi:play',s==='paused'?'v_resume':'v_start',!st);
    if(rocVacHas(st,'home'))b+=btn('vdock','mdi:home-import-outline','v_dock',!st||s==='docked');
    const pick=kind==='plain'&&areaVacs.length>1&&areaVacs.indexOf(id)>=0;
    return'<div class="xp-vac'+(err?' err':'')+(pick?' pick':'')+(pick&&tgt===id?' on':'')+'"'+(pick?' data-xp="vtarget" data-e="'+rocHcEsc(id)+'" role="radio" aria-checked="'+(tgt===id)+'" tabindex="0" title="'+T('v_target')+'"':'')+'><i style="'+(col?'background:'+rocHcEsc(col):'')+'"></i><b>'+rocHcEsc(rocVacName(S,id))+'</b><span>'+rocHcEsc([stTxt(s)||'—',isFinite(bat)?rocLcT(lang,'bat',{n:Math.round(bat)}):''].filter(Boolean).join(' · '))+'</span><span class="xp-vbs">'+b+'</span></div>';
  });
  const allRows=avRows.concat(plRows);
  if(allRows.length)h+='<div class="xp-lbl">'+T('vacuums')+'</div><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">'+allRows.join('')+'</div>';
  // the running job: what is done, who is where, when it ends; stop it
  if(job){
    const jl=[];
    const qs=job.queues&&typeof job.queues==='object'?job.queues:{};
    Object.keys(qs).forEach(function(vac){
      const q=qs[vac]||{},items=Array.isArray(q.items)?q.items:[];
      const act=items.find(function(it){return it&&(it.state==='active'||it.state==='sent');}),next=items.find(function(it){return it&&it.state==='queued';});
      const blk=items.filter(function(it){return it&&it.state==='blocked';});
      const kindT=function(it){return rocLcT(lang,it.kind==='wet'?'wet':'dry');};
      const roomT=function(it){return String(it.room||(Array.isArray(it.rooms)?it.rooms.join(', '):''));};
      const parts=[];
      if(q.robot_error)parts.push(String(q.robot_error));
      if(act)parts.push(roomT(act)+' · '+kindT(act)+(isFinite(rocHcNum(act.pct))?' '+Math.round(rocHcNum(act.pct))+' %':''));
      if(next)parts.push(act?rocLcT(lang,'q_next',{r:roomT(next)}):roomT(next)+' · '+kindT(next)+(Array.isArray(next.waits_for)&&next.waits_for.length?' · '+rocLcT(lang,'q_waits',{v:next.waits_for.map(function(x){return rocVacName(S,x);}).join(', ')}):''));
      if(!act&&!next&&!blk.length)return;
      blk.forEach(function(it){parts.push(rocLcT(lang,'q_blocked',{r:roomT(it)+(it.reason?' ('+it.reason+')':'')}));});
      const sid=ids.find(function(x){return rocAvVacOf(card._hass,x)===vac;}),col=sid?colorOf(sid):'';
      jl.push('<div class="xp-vac'+(q.robot_error?' err':'')+'"><i style="'+(col?'background:'+rocHcEsc(col):'')+'"></i><b>'+rocHcEsc(rocVacName(S,vac))+'</b><span>'+rocHcEsc(parts.join(' · ')||rocLcT(lang,'q_idle'))+'</span></div>');
    });
    const fin=job.finish_at?rocIsoTime(lang,job.finish_at):'';
    h+='<div class="xp-lbl">'+T('job')+'</div><div class="xp-job"><b>'+T('job_sum',{d:rocHcNum(job.passes_done)||0,n:rocHcNum(job.passes_total)||0,t:fin||'—'})+'</b></div>'
      +(jl.length?'<div style="display:flex;flex-direction:column;gap:8px">'+jl.join('')+'</div>':'')
      +(Array.isArray(job.warnings)&&job.warnings.length?'<div class="xp-hint warn">'+job.warnings.map(function(x){return rocHcEsc(String(x));}).join('<br>')+'</div>':'')
      +'<div class="xp-acts"><button class="xp-sec xp-stop" data-xp="cancel">'+T('job_cancel')+'</button></div>';
  }
  let n=0,cells='';
  if(kind==='anyvac'){
    const sel=rocAvSel(S,ids);
    const av=rooms.map(function(r){const x=r.cfg.anyvac_room?rocAvRoom(S,ids,r.cfg.anyvac_room):null;return x&&x.name?{r:r,x:x}:null;}).filter(Boolean);
    P.sel=av.filter(function(o){return sel.indexOf(String(o.x.name))>=0;}).map(function(o){return String(o.x.name);});
    cells=av.map(function(o){
      const q=sel.indexOf(String(o.x.name))>=0,lt=[o.x.last_dry?rocLcT(lang,'dry')+' '+ago(o.x.last_dry):'',o.x.last_wet?rocLcT(lang,'wet')+' '+ago(o.x.last_wet):''].filter(function(v){return v&&!/ $/.test(v);}).join(' · ');
      return'<button class="xp-room'+(q?' q':'')+'" data-xp="q" data-v="'+rocHcEsc(o.x.name)+'" aria-pressed="'+q+'"><span class="n">'+rocHcEsc(o.r.name)+'</span><span class="s"><i></i>'+rocHcEsc(lt||'—')+'</span></button>';
    }).join('');
    n=P.sel.length;
    h+='<div class="xp-lbl">'+T('mode')+'</div><div class="xp-modes" style="margin-top:8px">'+['dry','wet','both'].map(function(m){return'<button data-xp="mode" data-v="'+m+'"'+(P.mode===m?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+T(m)+'</button>';}).join('')+'</div>';
  }else if(kind==='plain'){
    const sel=card._cleanSel||[];
    const pr=rooms.map(function(r){const ar=rocCleanArea(card._hass,r.cfg,r.name,card._config);return ar?{r:r,a:ar}:null;}).filter(Boolean);
    P.sel=sel.filter(function(a){return pr.some(function(o){return o.a===a;});});
    cells=pr.map(function(o){
      const q=sel.indexOf(o.a)>=0;
      return'<button class="xp-room'+(q?' q':'')+'" data-xp="pq" data-v="'+rocHcEsc(o.a)+'" aria-pressed="'+q+'"><span class="n">'+rocHcEsc(o.r.name)+'</span><span class="s"><i></i>'+rocHcEsc(rocAreaName(card._hass,o.a))+'</span></button>';
    }).join('');
    n=P.sel.length;
    if(!pr.length)h+='<div class="xp-hint">'+T('area_hint')+'</div>';
    if(!areaVacs.length)h+='<div class="xp-hint warn">'+T('no_area_vac')+'</div>';
  }
  if(kind){
    h+='<div class="xp-lbl">'+T('queue')+'</div><div class="xp-rooms">'+cells+'</div>';
    // AnyVac's plan for the queue: who vacuums and mops which room, about how long
    if(kind==='anyvac'&&n&&!job){
      const roles=ids.map(function(id){const a=S[id]&&S[id].attributes;return a&&a.role_effective?[a.role_effective.dry?1:0,a.role_effective.wet?1:0]:null;});
      rocAvPlanFetch(card,P,P.sel,P.mode,roles);
      let ph='';
      if(P.planErr)ph='<div class="xp-hint warn">'+T('plan_err',{e:P.planErr})+'</div>';
      else if(!P.plan)ph='<div class="xp-hint">'+T('plan_wait')+'</div>';
      else{
        const pl=P.plan,need=P.mode==='both'?['dry','wet']:[P.mode],miss=[];
        need.forEach(function(k){
          const as=pl[k]&&typeof pl[k]==='object'?pl[k]:{},got=[];
          Object.keys(as).forEach(function(vac){const rs=Array.isArray(as[vac])?as[vac]:[];if(!rs.length)return;rs.forEach(function(x){got.push(String(x));});
            const sid=ids.find(function(x){return rocAvVacOf(card._hass,x)===vac;}),col=sid?colorOf(sid):'';
            ph+='<div class="xp-vac"><i style="'+(col?'background:'+rocHcEsc(col):'')+'"></i><b>'+T(k)+'</b><span>'+rocHcEsc(rocVacName(S,vac)+' · '+rs.join(', '))+'</span></div>';});
          P.sel.forEach(function(x){if(got.indexOf(x)<0&&miss.indexOf(x)<0)miss.push(x);});
        });
        if(isFinite(rocHcNum(pl.eta_min)))ph+='<div class="xp-hint">'+T('plan_eta',{n:Math.round(rocHcNum(pl.eta_min)),t:rocAtTime(lang,rocHcNum(pl.eta_min))})+'</div>';
        if(miss.length)ph+='<div class="xp-hint warn">'+T('plan_none',{r:miss.join(', ')})+'</div>';
      }
      h+='<div class="xp-lbl">'+T('plan')+'</div><div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">'+ph+'</div>';
    }
    if(!n)h+='<div class="xp-hint">'+T('nothing')+'</div>';
    const goT=job?(n===1?T('add1'):T('add',{n:n})):(n===1?T('start1'):T('start',{n:n}));
    const noVac=kind==='plain'&&!areaVacs.length;
    if(n)h+='<div class="xp-acts"><button class="xp-go" data-xp="go"'+(noVac?' disabled':'')+'>'+goT+'</button><button class="xp-sec" data-xp="clear">'+T('clear')+'</button></div>'; // 8.0.0: nothing queued → the hint only, no "Clean 0 rooms"
  }
  if(P.err)h+='<div class="xp-hint warn" role="alert">'+T('err',{e:P.err})+'</div>';
  return h;
}
// ---- dock badges of the lights and cleaning lenses ----
function rocFpLensBadges(card,def,lang){
  const S=card._hass.states,out={};
  const rooms=rocFpPlanRooms(card._config,def);
  const lit=rooms.filter(function(r){return r.lights.some(function(x){return S[x]&&S[x].state==='on';});}).length;
  out.lights={badge:lit?{t:String(lit),c:''}:null,active:lit>0,title:rocLcT(lang,'lens_lights')+' · '+(lit?rocLcT(lang,'l_lit',{n:lit}):rocLcT(lang,'l_none'))};
  const ids=rocAvSensors(card,def);
  let run=0,err=false,prog=-1;
  ids.forEach(function(id){
    const a=S[id]&&S[id].attributes;if(!a)return;
    if(a.vacuum_error||(a.dock_status&&a.dock_status.dock_error))err=true;
    if(a.in_cleaning){run++;const r=Array.isArray(a.rooms)?a.rooms.find(function(x){return x&&x.name===a.vacuum_room_name;}):null;const p=r?rocHcNum(r.progress_pct):NaN;if(isFinite(p))prog=Math.max(prog,p);}
  });
  let q=rocAvSel(S,ids).length;
  // 7.8.0: plain vacuums — how many clean, an error, the card's own queue
  if(!ids.length){
    rocPlainVacs(def).forEach(function(id){const st=S[id];if(!st)return;if(st.state==='error')err=true;if(st.state==='cleaning')run++;});
    q=(card._cleanSel||[]).length;
  }
  out.cleaning={badge:err?{t:'!',c:'var(--roc-alert-c)'}:(run?{t:String(run),c:''}:(q?{t:String(q),c:'#03a9f4'}:null)),active:run>0,ring:run&&prog>=0?prog:-1,
    title:rocLcT(lang,'lens_cleaning')+' · '+(err?rocLcT(lang,'c_err'):(run?rocLcT(lang,'c_run',{n:run}):(q?rocLcT(lang,'c_q',{n:q}):'—')))};
  return out;
}
// ---- Heating administration (7.5.0, HEATING_PLAN.md decision 8) -----------------------------------
// For admins only (hass.user.is_admin; heating.admin: false hides it): a sheet over the card with
// two tabs, opened from the house panel's footer or the `heating` action with view: check | log.
//   8.0.0-beta.2: a third tab in front, Strategy — is the heater's flow temperature right
//     (73-heat-strategy.js, HEATING_STRATEGY_PLAN.md); view: strategy.
//   Settings check — what Versatile Thermostat reports about every room: regulation (auto-TPI),
//     sensors, safety / heating failure detection / window, the house; then a list of findings
//     (warnings first) worked out from the same attributes.
//   Event log — the HA logbook of the last days (heating.log.days, 7): every time the central mode
//     stopped the heating is ONE event with its cause (high tariff, cooking, overload, by hand),
//     how long it lasted and the steps around it (the logbook entries of the house entities, the
//     rooms and heating.log's entities); a message an automation wrote with logbook.log on the
//     central mode (`… · kuchyň 2,4 kW · L1 4,3 A …`) is the event's summary, its kW and phase
//     currents are read out of it. The detail draws the highest current of each phase during the
//     pause (history of heating.log.phases), with the boiler's share (heating.log.boiler_amps) and
//     the main breaker (heating.log.breaker).
// Everything here only reads; nothing is changed from the sheet.
// In English the heating boiler (kotel) is the "heater": "boiler" reads as the hot-water tank
// (bojler, the water_heater). The config keys keep `boiler` (heating.boiler, log.boiler_*).
const ROC_AD_STR={
  en:{title:'Heating · administration',t_check:'Settings check',t_log:'Journal',close:'Close',back:'Back',reload:'Reload',
    c_reg:'Regulation',c_sens:'Sensors (temperature)',c_safe:'Safety',c_house:'House',findings:'Findings',
    cyc:'Cycle',cyc_v:'{n} min',out:'Outside',tpi_v:'{i} / {e} · {n} cycles',tpi_learn:'learning since {d} · {n} cycles',tpi_fix:'TPI {i} / {e}',no_vt:'not a Versatile Thermostat',
    ago_m:'{n} min ago',ago_h:'{n} h ago',ago_d:'{n} d ago',never:'—',
    sf_v:'{d} min → {p} %',sf_on:'SAFETY MODE',sf_none:'no safety',hf_v:'failure {d}',hf_none:'no failure detection',hf_on:'HEATING FAILURE',win:'window',win_open:'window open',
    h_mode:'Central mode',h_boiler:'Heater',h_tariff:'Tariff',h_cook:'Cooking',h_over:'Overload',on:'on',off:'off',
    w_presets:'{r}: all presets at {t} °C',w_presets_x:'The time-limited temperature runs through the boost preset and Frost protection holds the frost preset — now {f} °C. Set the presets in the thermostat\'s options.',
    w_learn:'{r}: auto-TPI learning stands still',w_learn_x:'The loop runs at full power ({s}); such cycles do not count. It moves on once the room gets close to its target.',
    w_learn0:'{r}: auto-TPI learning stands still',w_learn0_x:'The loop stays closed (target {t} °C, the room {c} °C); cycles without heating do not count. It moves on once the room needs heat.',
    w_hf:'{r}: heating failure detection is off',w_hf_x:'For floor heating turn it on with a delay of 2–3 h — it also catches a heater that dropped out.',
    i_hf:'{r}: heating failure detection off on purpose',i_hf_x:'heating.failure_detection: false — a stopped heater is not reported.',
    spi_boot:'SmartPI · learning {p} % · on/off',spi_wait:'SmartPI · waiting for a first response · on/off',spi_pulse:'SmartPI · measurement pulses',spi_cal:'SmartPI · calibration',
    spi_learn:'SmartPI · learning the room',spi_ok:'SmartPI · learned',spi_deg:'SmartPI · model unreliable',spi_none:'SmartPI · no diagnostics',spi_off:'learning off',spi_dt:'dead time {d}',
    i_spi:'{r}: SmartPI is still learning',i_spi_x:'Until it has a model of the room it heats on / off (hysteresis).',
    w_spi_off:'{r}: SmartPI learning is off',w_spi_off_x:'It stays with the model it has.',
    i_spi_blk:'{r}: SmartPI learning paused',i_spi_blk_x:'Reason: {b}.',spi_b_unav:'heating unavailable',spi_b_dist:'a disturbance',spi_b_paused:'paused by hand',
    w_spi_deg:'{r}: SmartPI model unreliable',w_spi_deg_x:'Its history is full but the time constant of the room is not reliable.',
    w_boil0:'The heater draws no current',w_boil0_x:'VTherm has called it for {d}, its phases have been near 0 A for {m}. Check its breaker.',a_relay_x:'Relay: {e}.',h_central:'Central configuration',
    w_keep:'A lost command to the heater is never repeated',w_keep_x:'VTherm sends the heater one "turn on". If its relay is unavailable just then (a restart, a Wi-Fi drop), the heater stays off until the next change. Set the central boiler\'s keep-alive delay in VTherm to 60 s, for example.',
    open_ha:'Open in Home Assistant:',
    i_au:'Room changes are not written into the journal',i_au_off:'The automation writing room changes into the journal is off',i_au_x:'Heating › Strategy › Room changes in the journal.',
    a_hf:'{r}: heating failure',a_hf_x:'The room did not warm up although it heated. Check the heater, the pump and the loop\'s valve.',
    w_sf:'{r}: no safety mode',w_sf_x:'Without it a silent sensor leaves the loop as it was.',
    a_sf:'{r}: running in safety mode',a_sf_x:'The thermometer is silent; the loop runs at {p} % until it reports again.',
    w_old:'{r}: the thermometer is silent',w_old_x:'Last value {a}. Replace the battery or restart it.',
    w_central:'{r}: ignores the central mode',w_central_x:'High tariff, cooking or an overload will not stop this loop.',
    w_under:'{r}: a switch is unavailable',w_under_x:'{e}',
    i_boost:'{r}: no slot for a time-limited temperature',i_boost_x:'The controller then only keeps a temperature (For 2 h / Until evening are hidden).',
    i_win:'{r}: no window detection',i_win_x:'An open window does not pause the heating.',
    i_pow:'{r}: device power {p} kW',i_pow_x:'Only VTherm\'s energy statistics; it does not change the regulation.',
    i_msg:'{r}: {m}',
    o_hf:'Heating failure detection everywhere',o_hf_x:'After {d} without warming up a room reports a failure.',
    o_sf:'Safety mode everywhere',o_sf_x:'{d} min without data → {p} % power.',
    o_central:'Every room follows the central mode',o_central_x:'Stopped at high tariff, cooking and overload, heating otherwise.',
    o_sens:'Every thermometer reports',o_sens_x:'The newest value of each is younger than its safety delay.',
    k_n:'Pauses',k_sum:'Stopped in total',k_max:'Longest',f_all:'All',f_change:'Changes',c_heater:'Heater',c_manifold:'Manifold',c_note:'Note',c_base:'when the strategy was set up',
    c_auto_x:'Changed outside the card — the card noticed it in the helper\'s history and wrote it here.',c_wait_x:'The verdict waits a few days after a change.',c_note_x:'Written in the Strategy tab.',c_day_x:'Written in the Analysis tab for the day that stood out.',c_point:'Curve point',c_experiment:'Experiment',c_exp_x:'Analysis tab › Experiments: the card compares the experiment\'s days with as many days before it.',c_exclude:'Signature',c_point_x:'Written by the card: this setting held every room with the bottleneck in the ideal range — a point of your heating curve (Analysis tab).',c_excl_x:'Left out of the energy signature in the Analysis tab.',f_cooking:'Cooking',f_overload:'Overload',f_tariff:'High tariff',f_sensor:'Sensors',f_manual:'By hand',f_other:'Other',
    today:'Today',loading:'Loading…',err:'The logbook could not be read: {e}',empty:'Nothing in the last {n} days.',pick:'Pick an event.',
    e_cooking:'Cooking → heater paused',e_overload:'Supply overload → heater off',e_tariff:'High tariff → heating stopped',e_manual:'Stopped by hand',e_other:'Heating paused',
    e_mode:'House mode → {m}',e_by_hand:'by hand',e_na:'{r}: thermostat unavailable',e_back:'{r}: thermostat back',e_off_hand:'{r}: turned off by hand',e_on_hand:'{r}: turned on by hand',
    pause:'pause {d}',lasts:'lasts {d}',out_for:'for {d}',react:'reaction {s} s',kw:'kitchen {v} kW',
    m_main:'Main supply',m_boiler:'Heater',m_of:'highest {v} of {b}',m_boiler_part:'heater',m_rest:'everything else',m_load:'current',m_sum:'{v} A over the three phases',
    steps:'Steps',phases:'Highest phase current during the pause',ph_msg:'Phase currents when it was written',ph_load:'Reading the currents…',with_b:'With the heater running the highest phase would be ~{v} A.',breaker:'breaker {v} A',
    s_on:'on',s_off:'off',s_unavailable:'unavailable',s_heat:'heats',s_idle:'idle'},
  cs:{title:'Topení · správa',t_check:'Kontrola nastavení',t_log:'Deník',close:'Zavřít',back:'Zpět',reload:'Načíst znovu',
    c_reg:'Regulace',c_sens:'Čidla (teplota)',c_safe:'Bezpečnost',c_house:'Dům',findings:'Kontrola nastavení',
    cyc:'Cyklus',cyc_v:'{n} min',out:'Venku',tpi_v:'{i} / {e} · {n} cyklů',tpi_learn:'učí se od {d} · {n} cyklů',tpi_fix:'TPI {i} / {e}',no_vt:'není Versatile Thermostat',
    ago_m:'před {n} min',ago_h:'před {n} h',ago_d:'před {n} dny',never:'—',
    sf_v:'{d} min → {p} %',sf_on:'NOUZOVÝ REŽIM',sf_none:'bez nouzového režimu',hf_v:'porucha {d}',hf_none:'bez detekce poruchy',hf_on:'PORUCHA TOPENÍ',win:'okno',win_open:'okno otevřené',
    h_mode:'Centrální režim',h_boiler:'Kotel',h_tariff:'Tarif',h_cook:'Vaření',h_over:'Přetížení',on:'zapnuto',off:'vypnuto',
    w_presets:'{r}: presety mají všude {t} °C',w_presets_x:'Dočasná teplota jede přes preset boost a Proti mrazu drží preset frost – teď {f} °C. Presety se nastavují v možnostech termostatu.',
    w_learn:'{r}: učení auto-TPI stojí',w_learn_x:'Okruh jede na plný výkon ({s}); takové cykly se nepočítají. Pohne se, až se místnost přiblíží k cíli.',
    w_learn0:'{r}: učení auto-TPI stojí',w_learn0_x:'Okruh zůstává zavřený (cíl {t} °C, v místnosti {c} °C); cykly bez topení se nepočítají. Pohne se, až bude místnost potřebovat teplo.',
    w_hf:'{r}: detekce poruchy topení je vypnutá',w_hf_x:'Pro podlahovku zapnout se zpožděním 2–3 h – chytí i vypadlý kotel.',
    i_hf:'{r}: detekce poruchy topení vědomě vypnutá',i_hf_x:'heating.failure_detection: false – vypadlý kotel se nehlásí.',
    spi_boot:'SmartPI · učí se {p} % · zap/vyp',spi_wait:'SmartPI · čeká na první odezvu · zap/vyp',spi_pulse:'SmartPI · měřicí pulzy',spi_cal:'SmartPI · kalibrace',
    spi_learn:'SmartPI · učí se místnost',spi_ok:'SmartPI · naučeno',spi_deg:'SmartPI · model nespolehlivý',spi_none:'SmartPI · bez diagnostiky',spi_off:'učení vypnuté',spi_dt:'mrtvá doba {d}',
    i_spi:'{r}: SmartPI se teprve učí',i_spi_x:'Dokud nemá model místnosti, topí jen zap/vyp (hystereze).',
    w_spi_off:'{r}: učení SmartPI je vypnuté',w_spi_off_x:'Zůstane u modelu, který má.',
    i_spi_blk:'{r}: učení SmartPI pozastaveno',i_spi_blk_x:'Důvod: {b}.',spi_b_unav:'topení nedostupné',spi_b_dist:'rušení',spi_b_paused:'pozastaveno ručně',
    w_spi_deg:'{r}: model SmartPI je nespolehlivý',w_spi_deg_x:'Historie je plná, ale časová konstanta místnosti není spolehlivá.',
    w_boil0:'Kotel nebere proud',w_boil0_x:'VTherm ho volá {d} a jeho fáze mají už {m} skoro 0 A. Zkontroluj jistič kotle.',a_relay_x:'Relé: {e}.',h_central:'Centrální konfigurace',
    w_keep:'Ztracený povel kotli se nezopakuje',w_keep_x:'VTherm pošle kotli jedno „zapnout“. Když je jeho relé zrovna nedostupné (restart, výpadek Wi-Fi), kotel zůstane stát až do další změny. Nastav ve VTherm u centrálního kotle keep-alive třeba na 60 s.',
    open_ha:'Otevřít v Home Assistantu:',
    i_au:'Změny místností se nezapisují do deníku',i_au_off:'Automatizace zápisu změn místností do deníku je vypnutá',i_au_x:'Topení › Strategie › Změny místností v deníku.',
    a_hf:'{r}: porucha topení',a_hf_x:'Místnost se neohřála, přestože topila. Zkontroluj kotel, čerpadlo a ventil okruhu.',
    w_sf:'{r}: chybí nouzový režim',w_sf_x:'Bez něj nechá umlklé čidlo okruh tak, jak byl.',
    a_sf:'{r}: běží nouzový režim',a_sf_x:'Teploměr mlčí; okruh jede na {p} %, dokud se znovu neozve.',
    w_old:'{r}: teploměr se neozývá',w_old_x:'Poslední hodnota {a}. Vyměň baterii nebo ho restartuj.',
    w_central:'{r}: neposlouchá centrální režim',w_central_x:'Vysoký tarif, vaření ani přetížení tenhle okruh nezastaví.',
    w_under:'{r}: spínač je nedostupný',w_under_x:'{e}',
    i_boost:'{r}: bez slotu pro dočasnou teplotu',i_boost_x:'Ovladač pak teplotu jen drží (Na 2 h / Do večera se skryjí).',
    i_win:'{r}: bez detekce okna',i_win_x:'Otevřené okno topení nepozastaví.',
    i_pow:'{r}: výkon zařízení {p} kW',i_pow_x:'Jen statistika energie ve VTherm, na regulaci nemá vliv.',
    i_msg:'{r}: {m}',
    o_hf:'Detekce poruchy topení všude',o_hf_x:'Po {d} bez ohřevu místnost ohlásí poruchu.',
    o_sf:'Nouzový režim všude',o_sf_x:'{d} min bez dat → {p} % výkonu.',
    o_central:'Všechny místnosti poslouchají centrální režim',o_central_x:'Stopped při VT, vaření a přetížení, jinak topí.',
    o_sens:'Všechny teploměry hlásí',o_sens_x:'Poslední hodnota každého je mladší než jeho nouzová prodleva.',
    k_n:'Pauzy',k_sum:'Stálo celkem',k_max:'Nejdelší',f_all:'Vše',f_change:'Změny',c_heater:'Kotel',c_manifold:'Rozdělovač',c_note:'Poznámka',c_base:'při nastavení strategie',
    c_auto_x:'Změněno mimo kartu — karta si toho všimla v historii helperu a zapsala to sem.',c_wait_x:'Verdikt po změně pár dní čeká.',c_note_x:'Zapsáno v záložce Strategie.',c_day_x:'Zapsáno v záložce Analýza k vybočujícímu dni.',c_point:'Bod křivky',c_experiment:'Pokus',c_exp_x:'Záložka Analýza › Pokusy: karta porovná dny pokusu se stejným počtem dní předtím.',c_exclude:'Podpis',c_point_x:'Zapsala karta: tohle nastavení udrželo všechny místnosti a úzké hrdlo topilo v ideálním pásmu — bod tvé topné křivky (záložka Analýza).',c_excl_x:'Vynecháno z energetického podpisu v záložce Analýza.',f_cooking:'Vaření',f_overload:'Přetížení',f_tariff:'VT',f_sensor:'Čidla',f_manual:'Ručně',f_other:'Ostatní',
    today:'Dnes',loading:'Načítám…',err:'Logbook se nepodařilo načíst: {e}',empty:'Za posledních {n} dní nic.',pick:'Vyber událost.',
    e_cooking:'Vaří se → kotel pozastaven',e_overload:'Přetížení přívodu → kotel vypnut',e_tariff:'VT → topení stojí',e_manual:'Zastaveno ručně',e_other:'Topení pozastaveno',
    e_mode:'Režim domu → {m}',e_by_hand:'ručně',e_na:'{r}: termostat nedostupný',e_back:'{r}: termostat znovu hlásí',e_off_hand:'{r}: vypnuto ručně',e_on_hand:'{r}: zapnuto ručně',
    pause:'pauza {d}',lasts:'trvá {d}',out_for:'na {d}',react:'reakce {s} s',kw:'kuchyň {v} kW',
    m_main:'Hlavní přívod',m_boiler:'Kotel',m_of:'nejvíc {v} z {b}',m_boiler_part:'kotel',m_rest:'ostatní',m_load:'proud',m_sum:'{v} A na třech fázích',
    steps:'Průběh',phases:'Nejvyšší proud fází během pauzy',ph_msg:'Proudy fází v okamžiku zápisu',ph_load:'Načítám proudy…',with_b:'Kdyby běžel kotel, měla by nejvyšší fáze ~{v} A.',breaker:'jistič {v} A',
    s_on:'zapnuto',s_off:'vypnuto',s_unavailable:'nedostupné',s_heat:'topí',s_idle:'nečinný'},
};
function rocAdT(lang,k,v){const t=ROC_AD_STR[lang]||ROC_AD_STR.en;let s=t[k]!=null?t[k]:(ROC_AD_STR.en[k]!=null?ROC_AD_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
// The administration is for admins, unless heating.admin is false.
function rocAdAllowed(hass,cAll){
  const H=cAll&&cAll.heating&&typeof cAll.heating==='object'?cAll.heating:{};
  return H.admin!==false&&!!(hass&&hass.user&&hass.user.is_admin);
}
function rocAdLog(cAll){
  const H=cAll&&cAll.heating&&typeof cAll.heating==='object'?cAll.heating:{},L=H.log&&typeof H.log==='object'?H.log:{};
  const ents=function(v){return(Array.isArray(v)?v:(v?[v]:[])).map(function(x){return String(x&&typeof x==='object'?x.entity||'':x);}).filter(function(x){return/^[a-z_]+\.[a-z0-9_]+$/.test(x);});};
  const n=rocHcNum(L.days);
  return{days:n>0?Math.min(30,Math.round(n)):7,cooking:ents(L.cooking),overload:ents(L.overload),phases:ents(L.phases),boilerPhases:ents(L.boiler_phases),entities:ents(L.entities),
    breaker:rocHcNum(L.breaker)>0?rocHcNum(L.breaker):NaN,boilerA:rocHcNum(L.boiler_amps)>0?rocHcNum(L.boiler_amps):NaN};
}
// "{n} min / h / days ago" for a time in ms
function rocAdAgo(lang,ms,now){
  if(!(ms>0))return rocAdT(lang,'never');
  const m=Math.max(0,((now||Date.now())-ms)/60000);
  return m<90?rocAdT(lang,'ago_m',{n:Math.round(m)}):(m<2880?rocAdT(lang,'ago_h',{n:Math.round(m/60)}):rocAdT(lang,'ago_d',{n:Math.round(m/1440)}));
}
function rocAdDur(lang,min){return min>0?rocHcDur(lang,min):rocHcT(lang,'min',{n:0});}
// One room's VTherm facts the check needs (pure). auto_tpi_learning sits in specific_states on
// VTherm 10.6, at the top on older ones.
// 8.0.0-beta.6: SmartPI (VTherm's regulation plugin) — its diagnostics sensor (state: bootstrap_hysteresis /
// calibration / stable / learning_pulses; live.learning.stage: bootstrap / measurement pulses / learning / monitoring /
// degraded), named by the thermostat's specific_states.regulation_diagnostics
function rocAdSpi(ds){
  if(!ds)return{diag:false};
  const o=function(v){return v&&typeof v==='object'?v:{};};
  const lv=o(o(ds.attributes).live),le=o(lv.learning),md=o(lv.model);
  const dt=rocHcNum(md.deadtime_heat_s);
  return{diag:true,state:String(ds.state||''),stage:String(le.stage||''),on:le.enabled!==false,block:le.block_reason?String(le.block_reason):'',
    prog:rocHcNum(le.bootstrap_progress_percent),wait:/^step1/.test(String(le.bootstrap_status||'')),dt:md.deadtime_heat_reliable===true&&dt>0?dt/60:NaN};
}
function rocAdRoom(st,now,S){
  const a=(st&&st.attributes)||{},ss=a.specific_states&&typeof a.specific_states==='object'?a.specific_states:{};
  const cf=a.configuration&&typeof a.configuration==='object'?a.configuration:{};
  const o=function(v){return v&&typeof v==='object'?v:{};};
  const sm=o(a.safety_manager),hf=o(a.heating_failure_detection_manager),wm=o(a.window_manager),pm=o(a.power_manager),sw=o(a.vtherm_over_switch);
  const at=o(ss.auto_tpi_learning&&typeof ss.auto_tpi_learning==='object'?ss.auto_tpi_learning:a.auto_tpi_learning);
  const pt=o(a.preset_temperatures);
  const lt=Date.parse(ss.last_temperature_datetime||'');
  const spi=cf.proportional_function==='smartpi'?rocAdSpi(S&&ss.regulation_diagnostics?S[ss.regulation_diagnostics]:null):null;
  return{vt:!!a.specific_states,spi:spi,cur:rocHcNum(a.current_temperature),target:rocHcNum(a.temperature),pw:rocHcNum(a.power_percent),
    cycle:rocHcNum(cf.cycle_min),central:cf.is_controlled_by_central_mode,
    tpiOn:ss.auto_tpi_state==='on'||at.autolearn_enabled===true,ci:rocHcNum(at.coeff_indoor_heat),co:rocHcNum(at.coeff_outdoor_heat),cycles:rocHcNum(at.total_cycles),
    learnFrom:Date.parse(at.learning_start_date||''),learn:String(at.last_learning_status||''),ti:rocHcNum(sw.tpi_coef_int),te:rocHcNum(sw.tpi_coef_ext),
    tempAt:isFinite(lt)?lt:NaN,ext:rocHcNum(ss.ext_current_temperature),
    sfCfg:a.is_safety_configured,sfOn:sm.safety_state==='on',sfDelay:rocHcNum(sm.safety_delay_min),sfPct:rocHcNum(sm.safety_default_on_percent),
    hfCfg:a.is_heating_failure_detection_configured,hfOn:hf.heating_failure_state==='on',hfDelay:rocHcNum(hf.detection_delay_min),
    winCfg:a.is_window_configured,winOpen:wm.window_state==='on',
    devPow:rocHcNum(pm.device_power),under:Array.isArray(ss.unavailable_underlying_entities)?ss.unavailable_underlying_entities.map(String):[],
    msgs:Array.isArray(ss.messages)?ss.messages.map(String).filter(Boolean):[],
    presets:['frost','eco','comfort','boost'].map(function(k){return rocHcNum(pt[k+'_temp']);}),now:now||Date.now()};
}
// The settings check (pure): cards of facts and the findings, alert > warn > ok > info.
const ROC_AD_IDLE_MIN=45,ROC_AD_IDLE_A=0.3,ROC_AD_IDLE_WIN=60,ROC_AD_BZ_TTL=300000;
// How long no phase has drawn ROC_AD_IDLE_A or more (pure): rows = history_during_period's answer, the last
// ROC_AD_IDLE_WIN minutes (with the state at its start). A busy row stays busy until the next row of its phase.
// {idle: minutes, full: true when no phase was busy in the whole window}
function rocAdIdleFrom(rows,ids,now,win){
  const w0=now-win*60000;let last=-Infinity;
  ids.forEach(function(id){
    const R=((rows&&rows[id])||[]).map(function(x){const t=x.lu!=null?x.lu*1000:Date.parse(x.last_updated||x.last_changed||'');return{t:isFinite(t)?Math.max(t,w0):w0,v:rocHcNum(x.s!=null?x.s:x.state)};}).sort(function(a,b){return a.t-b.t;});
    R.forEach(function(r,i){if(isFinite(r.v)&&Math.abs(r.v)>=ROC_AD_IDLE_A){const e=i+1<R.length?R[i+1].t:now;if(e>last)last=e;}});
  });
  return last===-Infinity?{idle:win,full:true}:{idle:Math.max(0,(now-last)/60000),full:false};
}
// reads the boiler phases' last hour when the heater is called (at most every 5 min); the result waits in card._adBz
function rocAdBoilerLoad(card){
  const hass=card&&card._hass,cAll=card&&card._config;if(!hass||typeof hass.callWS!=='function')return;
  const house=rocHpHouse(hass,cAll),L=rocAdLog(cAll),bS=house.boiler&&hass.states[house.boiler];
  if(!bS||bS.state!=='on'||!L.boilerPhases.length)return;
  const now=Date.now(),z=card._adBz;if(z&&(z.loading||now-z.at<ROC_AD_BZ_TTL))return;
  card._adBz=Object.assign({},z||{},{loading:true});
  Promise.resolve(hass.callWS({type:'history/history_during_period',start_time:new Date(now-ROC_AD_IDLE_WIN*60000).toISOString(),end_time:new Date(now).toISOString(),
    entity_ids:L.boilerPhases,minimal_response:true,no_attributes:true,significant_changes_only:false})).then(function(r){
    card._adBz=Object.assign({at:now},rocAdIdleFrom(r,L.boilerPhases,now,ROC_AD_IDLE_WIN));
    if(card._ad){card._ad.sig='';rocAdUpdate(card);}if(card._hp)rocHpUpdate(card);
  }).catch(function(){card._adBz={at:now,idle:NaN};});
}
function rocAdCheck(hass,cAll,lang,now,bz){
  now=now||Date.now();
  const S=(hass&&hass.states)||{},rooms=rocHpRooms(cAll,null),house=rocHpHouse(hass,cAll),L=rocAdLog(cAll);
  const T=function(k,v){return rocAdT(lang,k,v);},F=function(v,d){return rocHcFmt(lang,v,d);};
  const R=rooms.map(function(r){return{name:rocHpName(hass,r),entity:r.entity,f:rocAdRoom(S[r.entity],now,S),st:S[r.entity],dev:((hass&&hass.entities)||{})[r.entity]&&hass.entities[r.entity].device_id||''};});
  const V=R.filter(function(x){return x.f.vt;});
  // 8.0.0-beta.6: heating.failure_detection: false — off on purpose: a note, not a warning
  const hfNo=!!(cAll&&cAll.heating&&cAll.heating.failure_detection===false);
  const ok='ok',warn='warn',n='';
  const reg=[],sens=[],safe=[];
  R.forEach(function(x){
    const f=x.f;
    if(!f.vt){reg.push({k:x.name,v:T('no_vt'),c:n});return;}
    if(f.tpiOn&&isFinite(f.ci))reg.push({k:x.name,v:isFinite(f.learnFrom)&&f.cycles<20?T('tpi_learn',{d:new Date(f.learnFrom).toLocaleDateString(lang,{day:'numeric',month:'numeric'}),n:f.cycles||0}):T('tpi_v',{i:F(f.ci,2),e:F(f.co,3),n:isFinite(f.cycles)?f.cycles:0}),c:/^power_out_of_range/.test(f.learn)?warn:n});
    else if(isFinite(f.ti))reg.push({k:x.name,v:T('tpi_fix',{i:F(f.ti,2),e:F(f.te,3)}),c:n});
    else if(f.spi){
      const q=f.spi,v=!q.diag?T('spi_none'):(q.state==='learning_pulses'||q.stage==='measurement pulses'?T('spi_pulse'):(q.state==='calibration'?T('spi_cal'):(q.stage==='bootstrap'?(q.wait?T('spi_wait'):T('spi_boot',{p:isFinite(q.prog)?Math.round(q.prog):0})):(q.stage==='learning'?T('spi_learn'):(q.stage==='monitoring'?T('spi_ok'):(q.stage==='degraded'?T('spi_deg'):'SmartPI'))))));
      reg.push({k:x.name,v:[v].concat(q.diag&&!q.on?[T('spi_off')]:[],isFinite(q.dt)?[T('spi_dt',{d:rocAdDur(lang,Math.round(q.dt))})]:[]).join(' · '),c:q.diag&&(!q.on||q.stage==='degraded')?warn:n});
    }
    const lim=(isFinite(f.sfDelay)&&f.sfDelay>0?f.sfDelay:60)*60000;
    sens.push({k:x.name,v:rocAdAgo(lang,f.tempAt,now),c:!isFinite(f.tempAt)?n:(now-f.tempAt>lim?warn:ok)});
    const p=[];
    p.push(f.sfOn?T('sf_on'):(f.sfCfg?T('sf_v',{d:isFinite(f.sfDelay)?f.sfDelay:'?',p:isFinite(f.sfPct)?Math.round(f.sfPct*100):'?'}):T('sf_none')));
    p.push(f.hfOn?T('hf_on'):(f.hfCfg?T('hf_v',{d:rocAdDur(lang,f.hfDelay)}):T('hf_none')));
    if(f.winCfg)p.push(T(f.winOpen?'win_open':'win'));
    safe.push({k:x.name,v:p.join(' · '),c:f.sfOn||f.hfOn?'alert':(f.sfCfg&&(f.hfCfg||hfNo)?ok:warn)});
  });
  // the cycle: the usual one, the rooms with another named
  const cy=V.filter(function(x){return isFinite(x.f.cycle);});
  if(cy.length){
    const cnt={};cy.forEach(function(x){cnt[x.f.cycle]=(cnt[x.f.cycle]||0)+1;});
    const top=+Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a];})[0];
    reg.push({k:T('cyc'),v:[T('cyc_v',{n:F(top,0)})].concat(cy.filter(function(x){return x.f.cycle!==top;}).map(function(x){return x.name+' '+T('cyc_v',{n:F(x.f.cycle,0)});})).join(' · '),c:n});
  }
  const ex=V.map(function(x){return x.f.ext;}).find(isFinite);
  if(isFinite(ex))sens.push({k:T('out'),v:F(ex)+' °C',c:n});
  const hs=[];
  const hgW=house.boiler&&S[house.boiler]?rocHgWord(lang,S[house.boiler],rocHgState(hass,cAll,house,bz,now),rocHgAmps({states:S},L.boilerPhases)):{t:'',c:''}; // 8.3.0
  const stv=function(id){const s=S[id];return s?String(s.state):'';};
  if(house.mode&&S[house.mode])hs.push({k:T('h_mode'),v:rocHpT(lang,'m_'+stv(house.mode)),c:stv(house.mode)==='Stopped'?warn:ok});
  if(house.boiler&&S[house.boiler])hs.push({k:T('h_boiler'),v:hgW.t,c:hgW.c==='bad'?'alert':n});
  if(house.tariff&&S[house.tariff.entity])hs.push({k:T('h_tariff'),v:rocHpT(lang,stv(house.tariff.entity)===house.tariff.high?'high':'low'),c:n});
  const lst=function(ids,k){ids.forEach(function(id){if(!S[id])return;const a=S[id].attributes||{};hs.push({k:T(k)+' · '+(a.friendly_name||id),v:rocAdState(lang,S[id].state),c:S[id].state==='on'&&k==='h_over'?warn:n});});};
  lst(L.cooking,'h_cook');lst(L.overload,'h_over');
  const cards=[{title:T('c_reg'),rows:reg},{title:T('c_sens'),rows:sens},{title:T('c_safe'),rows:safe}].filter(function(c){return c.rows.length;});
  if(hs.length)cards.push({title:T('c_house'),rows:hs});
  // findings: one per kind, naming every room it applies to
  const out=[];
  const add=function(lvl,k,test,vals){
    const hit=V.filter(function(x){return test(x.f,x);});if(!hit.length)return false;
    const v=Object.assign({r:hit.map(function(x){return x.name;}).join(', ')},vals?vals(hit[0].f,hit[0]):{});
    out.push({lvl:lvl,title:T(k,v),text:T(k+'_x',v),links:hit.filter(function(x){return x.dev;}).map(function(x){return{name:x.name,dev:x.dev};})});return true;
  };
  const icon={alert:'!',warn:'!',ok:'✓',info:'i'};
  add('alert','a_hf',function(f){return f.hfOn;});
  add('alert','a_sf',function(f){return f.sfOn;},function(f){return{p:isFinite(f.pw)?Math.round(f.pw):'?'};});
  const old=add('warn','w_old',function(f){return!f.sfOn&&isFinite(f.tempAt)&&now-f.tempAt>(isFinite(f.sfDelay)&&f.sfDelay>0?f.sfDelay:60)*60000;},function(f){return{a:rocAdAgo(lang,f.tempAt,now)};});
  add('warn','w_presets',function(f){return f.presets.every(isFinite)&&f.presets.every(function(p){return p===f.presets[0];});},function(f){return{t:F(f.presets[0],0),f:F(f.presets[0],0)};});
  // learning stands still: power_out_of_range(100.0% …) = full power, (0.0% …) = the loop closed
  const lp=function(f){const m=/^power_out_of_range\((\d+(?:\.\d+)?)%/.exec(f.learn);return m?+m[1]:NaN;};
  add('warn','w_learn',function(f){return f.tpiOn&&lp(f)>=50;},function(f){return{s:isFinite(f.target)?F(f.cur)+' → '+F(f.target)+' °C':'100 %'};});
  add('warn','w_learn0',function(f){return f.tpiOn&&lp(f)<50;},function(f){return{t:F(f.target),c:F(f.cur)};});
  const hfOff=add(hfNo?'info':'warn',hfNo?'i_hf':'w_hf',function(f){return f.hfCfg===false;});
  const sfOff=add('warn','w_sf',function(f){return f.sfCfg===false;});
  const cOff=house.mode?add('warn','w_central',function(f){return f.central===false;}):true;
  add('warn','w_under',function(f){return f.under.length>0;},function(f){return{e:f.under.join(', ')};});
  add('warn','w_spi_off',function(f){return!!(f.spi&&f.spi.diag&&!f.spi.on);});
  add('warn','w_spi_deg',function(f){return!!(f.spi&&f.spi.diag&&f.spi.on&&f.spi.stage==='degraded');});
  // 8.3.0: the heater guard (76-heat-guard.js): the relay VTherm switches, or the phases, say it does not heat
  const bS=house.boiler&&S[house.boiler],hg=rocHgState(hass,cAll,house,bz,now);
  if(hg&&hg.kind==='power'){const p=rocHgPower(bS,0,bz,now);out.push({lvl:'alert',title:T('w_boil0'),text:T('w_boil0_x',{d:rocAdDur(lang,Math.round(p.called)),m:rocAdDur(lang,Math.round(bz.idle))+(bz.full?'+':'')})});}
  else if(hg){const x=rocHgText(hass,lang,hg,rooms);out.push({lvl:hg.kind==='stuck'?'warn':'alert',title:x.title,text:x.text+' '+T('a_relay_x',{e:hg.relay})});}
  // one command a call: lost while the relay is unavailable (a restart), and VTherm never repeats it
  const bm=bS&&bS.attributes&&bS.attributes.central_boiler_manager;
  if(bm&&typeof bm==='object'&&rocHgRelay(bS)&&rocHcNum(bm.keep_alive_boiler_delay_sec)===0){
    const be=((hass&&hass.entities)||{})[house.boiler];
    out.push({lvl:'warn',title:T('w_keep'),text:T('w_keep_x'),links:be&&be.device_id?[{name:T('h_central'),dev:be.device_id}]:[]});
  }
  if(V.length&&!hfOff&&V.every(function(x){return x.f.hfCfg;}))out.push({lvl:ok,title:T('o_hf'),text:T('o_hf_x',{d:rocAdDur(lang,V[0].f.hfDelay)})});
  if(V.length&&!sfOff&&V.every(function(x){return x.f.sfCfg;}))out.push({lvl:ok,title:T('o_sf'),text:T('o_sf_x',{d:isFinite(V[0].f.sfDelay)?V[0].f.sfDelay:'?',p:isFinite(V[0].f.sfPct)?Math.round(V[0].f.sfPct*100):'?'})});
  if(V.length&&!cOff&&V.every(function(x){return x.f.central===true;}))out.push({lvl:ok,title:T('o_central'),text:T('o_central_x')});
  if(V.length&&!old&&V.every(function(x){return isFinite(x.f.tempAt);}))out.push({lvl:ok,title:T('o_sens'),text:T('o_sens_x')});
  add('info','i_boost',function(f,x){return!rocHcBoost(hass,x.entity);});
  // 8.0.0-beta.7: the room changes are not written into the strategy's journal
  const SC=rocStCfg(hass,cAll);
  if(SC&&SC.journal&&S[SC.journal]){const ae=rocStAutoEnt(hass);if(!ae||S[ae].state==='off')out.push({lvl:'info',title:T(ae?'i_au_off':'i_au'),text:T('i_au_x')});}
  const spiB={'heating unavailable':'spi_b_unav','disturbance':'spi_b_dist','paused':'spi_b_paused'};
  add('info','i_spi',function(f){return!!(f.spi&&f.spi.diag&&f.spi.on&&!f.spi.block&&(f.spi.stage==='bootstrap'||f.spi.stage==='measurement pulses'));});
  add('info','i_spi_blk',function(f){return!!(f.spi&&f.spi.diag&&f.spi.on&&f.spi.block);},function(f){return{b:spiB[f.spi.block]?T(spiB[f.spi.block]):f.spi.block};});
  add('info','i_win',function(f){return f.winCfg===false;});
  add('info','i_pow',function(f){return isFinite(f.devPow)&&f.devPow>0&&f.devPow<=0.05;},function(f){return{p:F(f.devPow,2)};});
  V.forEach(function(x){x.f.msgs.forEach(function(m){out.push({lvl:'info',title:T('i_msg',{r:x.name,m:m}),text:''});});});
  const ord={alert:0,warn:1,ok:2,info:3};
  out.sort(function(a,b){return ord[a.lvl]-ord[b.lvl];});
  out.forEach(function(c){c.icon=icon[c.lvl];});
  return{cards:cards,checks:out};
}
function rocAdState(lang,s){const k='s_'+s;return ROC_AD_STR.en[k]!=null?rocAdT(lang,k):String(s);}
// ---- the event log (pure parts) ----
// The entities whose logbook entries make the log: the central mode, the boiler, the tariff, the
// rooms, heating.log's cooking / overload / entities.
function rocHlEntities(hass,cAll){
  const house=rocHpHouse(hass,cAll),L=rocAdLog(cAll),out=[];
  const add=function(e){if(e&&out.indexOf(e)<0)out.push(e);};
  add(house.mode);add(house.boiler);if(house.tariff)add(house.tariff.entity);
  rocHpRooms(cAll,null).forEach(function(r){add(r.entity);});
  L.cooking.concat(L.overload,L.entities).forEach(add);
  return out;
}
// kW and phase currents out of a message: "… kuchyň 2,4 kW · L1 4,3 A · L2 0,9 A …"
function rocHlParse(msg){
  const s=String(msg||''),num=function(x){return parseFloat(String(x).replace(',','.'));};
  const k=/(-?\d+(?:[.,]\d+)?)\s*kW\b/.exec(s),ph=[];
  const re=/\bL([123])\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*A\b/g;let m;
  while((m=re.exec(s)))ph[+m[1]-1]=num(m[2]);
  return{kw:k?num(k[1]):NaN,ph:ph.length?[0,1,2].map(function(i){return isFinite(ph[i])?ph[i]:NaN;}):null};
}
// The entity whose change triggered the automation that wrote an entry ("state of switch.hdo").
function rocHlCause(e){const m=/^state of ([a-z_]+\.[a-z0-9_]+)/.exec(String(e&&e.context_source||''));return m?m[1]:'';}
function rocHlWhen(e){const w=e&&e.when;return typeof w==='number'?w*1000:Date.parse(w||'');}
// Logbook entries → events, newest first (pure). ctx: {mode, tariff, cooking, overload, rooms:{entity: name}}
const ROC_HL_NA_MIN=5;
function rocHlBuild(entries,ctx){
  const E=(Array.isArray(entries)?entries:[]).map(function(e){return Object.assign({t:rocHlWhen(e)},e);}).filter(function(e){return isFinite(e.t);}).sort(function(a,b){return a.t-b.t||((a.message!=null&&a.state==null)-(b.message!=null&&b.state==null));}); // same time: the state change before the message written with it
  const out=[],recent=[],roomNa={};let open=null,last=null,mode=null,id=0,pendNote=null;
  const rooms=ctx.rooms||{},roomSt={};
  const step=function(ev,e){ev.steps.push(e);};
  const typeOf=function(e){
    const c=rocHlCause(e);
    if(ctx.tariff&&c===ctx.tariff)return'tariff';
    if((ctx.cooking||[]).indexOf(c)>=0)return'cooking';
    if((ctx.overload||[]).indexOf(c)>=0)return'overload';
    if(e.context_user_id)return'manual';
    return'other';
  };
  E.forEach(function(e){
    const isMsg=e.message!=null&&e.state==null;
    if(e.entity_id===ctx.mode&&!isMsg){
      const s=String(e.state);
      if(s==='unavailable'||s==='unknown'){if(open)step(open,e);return;}
      if(s==='Stopped'&&mode!=='Stopped'){
        open={id:'e'+(++id),kind:'pause',type:typeOf(e),t:e.t,end:NaN,steps:[],msg:'',cause:rocHlCause(e),react:NaN};
        // what happened just before: the cause's own change, anything in the last 10 s
        recent.forEach(function(r){if(e.t-r.t<=60000&&(r.entity_id===open.cause||e.t-r.t<=10000))step(open,r);});
        const cz=recent.filter(function(r){return r.entity_id===open.cause&&e.t-r.t<=60000;}).pop();
        if(cz)open.react=(e.t-cz.t)/1000;
        step(open,e);out.push(open);
        // a message written a moment before the change (same automation run) belongs to it
        if(pendNote&&e.t-pendNote.t<=2000){out.splice(out.indexOf(pendNote),1);open.steps.push(pendNote.steps[0]);open.msg=pendNote.msg;if(open.type==='other'&&typeOf(pendNote.steps[0])!=='other')open.type=typeOf(pendNote.steps[0]);}
        pendNote=null;
      }else if(s!=='Stopped'&&open){open.end=e.t;step(open,e);last=open;open=null;}
      else if(s!==mode&&mode!=null&&e.context_user_id){out.push({id:'e'+(++id),kind:'mode',type:'manual',t:e.t,end:NaN,steps:[e],msg:'',state:s});}
      mode=s;recent.length=0;return;
    }
    if(isMsg){
      const tgt=open||(last&&e.t-last.end<=10000?last:null);
      if(tgt){step(tgt,e);if(!tgt.msg&&tgt.kind==='pause')tgt.msg=String(e.message);if(tgt.type==='other'&&typeOf(e)!=='other')tgt.type=typeOf(e);}
      else{const nt={id:'e'+(++id),kind:'note',type:'other',t:e.t,end:NaN,steps:[e],msg:String(e.message),name:e.name||''};out.push(nt);pendNote=nt;}
      return;
    }
    // a room: unavailable / back and a change by hand are events of their own, also inside a pause
    if(rooms[e.entity_id]!=null){
      const s=String(e.state),prev=roomSt[e.entity_id];roomSt[e.entity_id]=s;
      // 7.5.1: an outage is an event only from 5 min on — a restart or a reload of Versatile
      // Thermostat makes every thermostat unavailable for a second
      if(s==='unavailable'&&prev!=='unavailable')roomNa[e.entity_id]=e;
      else if(prev==='unavailable'&&s!=='unavailable'){const na=roomNa[e.entity_id];delete roomNa[e.entity_id];
        if(na&&e.t-na.t>=ROC_HL_NA_MIN*60000)out.push({id:'e'+(++id),kind:'room',type:'sensor',t:na.t,end:e.t,steps:[na,e],msg:'',room:rooms[e.entity_id],what:'na'});}
      else if(e.context_user_id&&(s==='off'||prev==='off'))out.push({id:'e'+(++id),kind:'room',type:'manual',t:e.t,end:NaN,steps:[e],msg:'',room:rooms[e.entity_id],what:s==='off'?'off':'on'});
      else if(open)step(open,e);
      else if(last&&e.t-last.end<=120000)step(last,e);
      return;
    }
    // any other entity: a step of the pause around it, or the cause of the next one
    if(open){step(open,e);return;}
    if(last&&e.t-last.end<=120000){step(last,e);return;}
    recent.push(e);if(recent.length>20)recent.shift();
  });
  const now=ctx.now||Date.now();
  Object.keys(roomNa).forEach(function(k){const na=roomNa[k];if(now-na.t>=ROC_HL_NA_MIN*60000)out.push({id:'e'+(++id),kind:'room',type:'sensor',t:na.t,end:NaN,steps:[na],msg:'',room:rooms[k],what:'na'});});
  out.forEach(function(ev){
    const p=rocHlParse(ev.msg||(ev.steps.find(function(s){return s.message;})||{}).message);
    ev.kw=p.kw;ev.ph=p.ph;
    ev.min=isFinite(ev.end)?(ev.end-ev.t)/60000:NaN;
  });
  return out.sort(function(a,b){return b.t-a.t;});
}
// journal entries → events of the log (pure): kind 'change', type 'change'
function rocHlChanges(journal,C,lang){
  return(journal||[]).map(function(j,i){return{id:'j'+i,kind:'change',type:'change',t:j.t,end:NaN,steps:[],msg:rocStSummary(lang,C,j),j:j};});
}
// KPIs over the pauses (pure)
function rocHlKpi(events,now){
  const P=events.filter(function(e){return e.kind==='pause';});
  const d=P.map(function(e){return((isFinite(e.end)?e.end:(now||Date.now()))-e.t)/60000;});
  return{n:P.length,sum:d.reduce(function(a,b){return a+b;},0),max:d.length?Math.max.apply(null,d):0};
}
function rocHlTitle(lang,ev){
  const T=function(k,v){return rocAdT(lang,k,v);};
  if(ev.kind==='pause')return T('e_'+ev.type);
  if(ev.kind==='mode')return T('e_mode',{m:rocHpT(lang,'m_'+ev.state)})+' · '+T('e_by_hand');
  if(ev.kind==='change')return ev.msg;
  if(ev.kind==='room')return T(ev.what==='na'?'e_na':(ev.what==='back'?'e_back':(ev.what==='off'?'e_off_hand':'e_on_hand')),{r:ev.room});
  return String(ev.msg||'').split(' · ')[0]||ev.name||'';
}
function rocHlSub(lang,ev,now){
  const T=function(k,v){return rocAdT(lang,k,v);},p=[];
  if(ev.kind==='pause'){
    p.push(isFinite(ev.min)?T('pause',{d:rocAdDur(lang,ev.min)}):T('lasts',{d:rocAdDur(lang,((now||Date.now())-ev.t)/60000)}));
    if(isFinite(ev.react))p.push(T('react',{s:Math.round(ev.react)}));
    if(isFinite(ev.kw)&&ev.kw>0.05)p.push(T('kw',{v:rocHcFmt(lang,ev.kw)}));
  }else if(ev.kind==='room'&&ev.what==='na')p.push(isFinite(ev.min)?rocAdT(lang,'out_for',{d:rocAdDur(lang,ev.min)}):rocAdT(lang,'lasts',{d:rocAdDur(lang,((now||Date.now())-ev.t)/60000)}));
  else if(ev.kind==='note'&&ev.name)p.push(ev.name);
  else if(ev.kind==='change'){p.push(T('c_'+(ev.j.type==='heater'||ev.j.type==='manifold'||ev.j.type==='note'||ev.j.type==='point'||ev.j.type==='exclude'||ev.j.type==='experiment'?ev.j.type:'note')));if(ev.j.baseline)p.push(T('c_base'));}
  return p.join(' · ');
}
// One step's line: the time, what happened, where it came from
function rocHlStep(lang,e,ctx,hass){
  const tm=new Date(e.t).toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit',second:'2-digit'}));
  if(e.message!=null&&e.state==null)return{t:tm,what:String(e.message),src:String(e.name||e.entity_id||'')};
  const st=hass&&hass.states&&hass.states[e.entity_id];
  const nm=(ctx.rooms&&ctx.rooms[e.entity_id])||e.name||(st&&st.attributes&&st.attributes.friendly_name)||e.entity_id;
  const lbl=e.entity_id===ctx.mode?rocHpT(lang,'m_'+e.state):rocAdState(lang,e.state);
  return{t:tm,what:nm+' → '+lbl,src:e.entity_id+' → '+e.state};
}
// The phase bars (pure SVG): max current per phase, the boiler's share on top, the breaker line.
function rocHlPhaseSvg(lang,ph,L){
  const v=ph.map(function(x){return isFinite(x)?x:0;}),bA=isFinite(L.boilerA)?L.boilerA:0;
  const top=Math.max(isFinite(L.breaker)?L.breaker*1.15:0,Math.max.apply(null,v)+bA,1)*1.05;
  const W=300,X0=26,BW=W-X0-4,row=24,H=row*3+(isFinite(L.breaker)?14:4),x=function(a){return X0+a/top*BW;};
  let s='';
  v.forEach(function(a,i){
    const y=4+i*row,hot=isFinite(L.breaker)&&a>=L.breaker*0.9;
    s+='<text x="0" y="'+(y+13)+'" class="hl-tx">L'+(i+1)+'</text>';
    s+='<rect x="'+X0+'" y="'+y+'" width="'+(x(a)-X0).toFixed(1)+'" height="16" rx="3" fill="'+(hot?'#ff6b5c':'#6aa8ff')+'"/>';
    if(bA)s+='<rect x="'+x(a).toFixed(1)+'" y="'+(y+.5)+'" width="'+(x(a+bA)-x(a)).toFixed(1)+'" height="15" rx="3" fill="none" stroke="#ffb35c" stroke-dasharray="3 2"/>';
    const lx=x(a+bA)+4,txt=rocHcEsc(rocHcFmt(lang,a))+' A';
    s+=lx<=W-36?'<text x="'+lx.toFixed(1)+'" y="'+(y+13)+'" class="hl-tx">'+txt+'</text>'
      :'<text x="'+Math.max(X0+30,x(a)-4).toFixed(1)+'" y="'+(y+12)+'" text-anchor="end" class="hl-tx in">'+txt+'</text>';
  });
  if(isFinite(L.breaker)){const bx=x(L.breaker).toFixed(1);s+='<line x1="'+bx+'" x2="'+bx+'" y1="0" y2="'+(row*3+2)+'" stroke="#ff6b5c" stroke-dasharray="4 3"/><text x="'+bx+'" y="'+(H-2)+'" text-anchor="middle" class="hl-tx r">'+rocHcEsc(rocAdT(lang,'breaker',{v:rocHcFmt(lang,L.breaker,0)}))+'</text>';}
  return'<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+s+'</svg>';
}
// 7.5.1: the meters on top of the log, live — the main supply per phase (the boiler's share in
// its colour, the rest in blue, the breaker as a line) and beside it the boiler's own meter (pure).
function rocHlMeters(lang,hass,L,house){
  const S=(hass&&hass.states)||{},T=function(k,v){return rocHcEsc(rocAdT(lang,k,v));};
  const val=function(id){const s=id&&S[id];const v=s?rocHcNum(s.state):NaN;return isFinite(v)?Math.max(0,v):NaN;};
  const M=L.phases.slice(0,3).map(val),B=L.boilerPhases.slice(0,3).map(val);
  if(!M.some(isFinite)&&!B.some(isFinite))return'';
  const hasB=B.some(isFinite),br=L.breaker;
  const top=Math.max(isFinite(br)?br*1.1:0,Math.max.apply(null,M.concat(B).map(function(x){return isFinite(x)?x:0;})),1);
  const pc=function(v){return Math.min(100,v/top*100).toFixed(1)+'%';};
  const A=function(v){return isFinite(v)?rocHcEsc(rocHcFmt(lang,v))+' A':'—';};
  const line=isFinite(br)?'<i class="mt-br" style="left:'+pc(br)+'"></i>':'';
  let h='<div class="hl-mt">';
  if(M.some(isFinite)){
    const peak=Math.max.apply(null,M.map(function(x){return isFinite(x)?x:0;}));
    h+='<div class="mt-c"><div class="mt-h"><b>'+T('m_main')+'</b><span>'+(isFinite(br)?T('m_of',{v:A(peak),b:rocHcFmt(lang,br,0)+' A'}):A(peak))+'</span></div>';
    M.forEach(function(m,i){
      const b=hasB&&isFinite(B[i])?Math.min(B[i],isFinite(m)?m:0):0,o=isFinite(m)?m-b:0,hot=isFinite(br)&&m>=br*0.9;
      h+='<div class="mt-r"><span>L'+(i+1)+'</span><div class="mt-t">'+line+'<i class="mt-b" style="width:'+pc(b)+'"></i><i class="mt-o'+(hot?' hot':'')+'" style="left:'+pc(b)+';width:'+pc(o)+'"></i></div><em>'+A(m)+'</em></div>';
    });
    h+='<div class="mt-lg">'+(hasB?'<span><i class="b"></i>'+T('m_boiler_part')+'</span>':'')+'<span><i class="o"></i>'+T(hasB?'m_rest':'m_load')+'</span>'+(isFinite(br)?'<span><i class="r"></i>'+T('breaker',{v:rocHcFmt(lang,br,0)})+'</span>':'')+'</div></div>';
  }
  if(hasB){
    const bs=house&&house.boiler&&S[house.boiler],on=bs?bs.state==='on':B.some(function(x){return x>0.5;});
    const sum=B.reduce(function(a,x){return a+(isFinite(x)?x:0);},0);
    h+='<div class="mt-c"><div class="mt-h"><b>'+T('m_boiler')+'</b><span class="'+(on?'on':'')+'">'+rocHcEsc(rocHpT(lang,on?'b_on':'b_off'))+'</span></div>';
    B.forEach(function(b,i){h+='<div class="mt-r"><span>L'+(i+1)+'</span><div class="mt-t"><i class="mt-b" style="width:'+pc(isFinite(b)?b:0)+'"></i></div><em>'+A(b)+'</em></div>';});
    h+='<div class="mt-lg"><span>'+T('m_sum',{v:rocHcFmt(lang,sum)})+'</span></div></div>';
  }
  return h+'</div>';
}
// ---- the sheet ----
const ROC_AD_CSS='.roc-hm-bd{position:absolute;inset:0;z-index:412;background:rgba(0,0,0,.4);}'
  +'.roc-hm{position:absolute;z-index:413;left:0;right:0;bottom:0;max-height:92%;height:92%;box-sizing:border-box;background:var(--card-background-color,#1c1f24);color:var(--primary-text-color,#f2f3f5);border-radius:14px 14px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.45);display:flex;flex-direction:column;font:14px/1.4 var(--paper-font-body1_-_font-family,system-ui,sans-serif);}'
  +'.hm-hd{display:flex;align-items:center;gap:8px 8px;padding:10px 14px 0 18px;flex-wrap:wrap}.hm-hd h3{margin:0 8px 0 0;font-size:16px;font-weight:600;flex:1 1 auto}.hm-tabs{display:flex;gap:6px;order:3;flex:1 1 100%;min-width:0;overflow-x:auto}'
  +'.hm-tabs button,.hm-chip{min-height:36px;border-radius:18px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:inherit;font:inherit;font-size:13px;padding:0 14px;cursor:pointer;white-space:nowrap}'
  +'.hm-tabs button.on,.hm-chip.on{background:rgba(106,168,255,.16);border-color:#6aa8ff}.hm-tabs b{display:inline-block;min-width:18px;margin-left:6px;border-radius:9px;background:#f5b041;color:#1c1f24;font-size:11px;line-height:18px}'
  +'.hm-x{background:none;border:0;color:inherit;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:22px;line-height:1}'
  +'.hm-bd{flex:1;min-height:0;overflow-y:auto;padding:12px 18px 18px;display:flex;flex-direction:column;gap:14px}'
  +'.hm-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.hm-card{border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:10px 12px;background:rgba(255,255,255,.03)}'
  +'.hm-card h4{margin:0 0 6px;font-size:12px;font-weight:600;color:var(--secondary-text-color,#9aa3ad);text-transform:uppercase;letter-spacing:.04em}'
  +'.hm-row{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:3px 0}.hm-row span{color:var(--secondary-text-color,#9aa3ad)}.hm-row b{font-weight:500;text-align:right;font-variant-numeric:tabular-nums}'
  +'.hm-row b.ok{color:#8fd9a6}.hm-row b.warn{color:#ffb877}.hm-row b.alert{color:#ff7a6c}'
  +'.hm-lbl{font-size:11px;color:var(--secondary-text-color,#9aa3ad);text-transform:uppercase;letter-spacing:.04em;margin-bottom:-6px}'
  +'.hm-ck{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid rgba(255,255,255,.06)}.hm-ck i{flex:none;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700;font-size:13px}'
  +'.hm-ck.alert i{background:rgba(255,107,92,.2);color:#ff7a6c}.hm-ck.warn i{background:rgba(255,162,76,.18);color:#ffb877}.hm-ck.ok i{background:rgba(90,200,120,.18);color:#8fd9a6}.hm-ck.info i{background:rgba(255,255,255,.08);color:#9aa3ad}'
  +'.hm-ck b{display:block;font-weight:600}.hm-ck span{font-size:13px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.hm-lk{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;font-size:12px;color:var(--secondary-text-color,#9aa3ad)}.hm-lk button{min-height:28px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:inherit;font:inherit;font-size:12px;padding:0 10px;cursor:pointer}'
  +'.hl-kpi{display:flex;gap:10px;flex-wrap:wrap}.hl-kpi div{flex:1 1 90px;border-radius:12px;background:rgba(255,255,255,.04);padding:8px 12px}.hl-kpi span{display:block;font-size:11px;color:var(--secondary-text-color,#9aa3ad)}.hl-kpi b{font-size:20px;font-weight:600;font-variant-numeric:tabular-nums}'
  +'.hl-f{display:flex;gap:6px;flex-wrap:wrap}.hm-chip{min-height:32px;padding:0 12px}.hm-chip small{opacity:.7;margin-left:4px}'
  +'.hl-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px;align-items:start}.hl-main.one{grid-template-columns:minmax(0,1fr)}'
  +'.hl-day{font-size:11px;color:var(--secondary-text-color,#9aa3ad);text-transform:uppercase;letter-spacing:.04em;padding:10px 0 4px}'
  +'.hl-ev{display:flex;gap:10px;width:100%;text-align:left;border:0;border-radius:10px;background:none;color:inherit;font:inherit;padding:8px;cursor:pointer;align-items:flex-start}.hl-ev.on{background:rgba(255,255,255,.06)}'
  +'.hl-ev i{flex:none;width:9px;height:9px;border-radius:50%;margin-top:6px}.hl-ev time{flex:none;font-variant-numeric:tabular-nums;color:var(--secondary-text-color,#9aa3ad);font-size:13px;min-width:40px}.hl-ev b{display:block;font-weight:500}.hl-ev span{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.hl-dt{border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:10px;position:sticky;top:0}.hl-dt h4{margin:0;font-size:16px}.hl-dt .w{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}.hl-dt p{margin:0;font-size:13px}'
  +'.hl-st{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;font-size:13px}.hl-st time{font-variant-numeric:tabular-nums;color:var(--secondary-text-color,#9aa3ad)}.hl-st small{display:block;font-size:11px;color:var(--secondary-text-color,#9aa3ad);font-family:ui-monospace,monospace;word-break:break-all}'
  +'.hl-ph svg{display:block;width:100%;max-width:440px;height:auto}.hl-tx{font-size:11px;fill:var(--primary-text-color,#f2f3f5)}.hl-tx.in{fill:#0b1a33;font-weight:600}.hl-tx.r{fill:#ff7a6c}'
  +'.hl-back{align-self:flex-start;background:none;border:1px solid rgba(255,255,255,.2);border-radius:8px;color:inherit;font:inherit;padding:5px 10px;cursor:pointer;min-height:32px}'
  +'.hm-msg{color:var(--secondary-text-color,#9aa3ad);padding:16px 0}'
  +'.hl-mt{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}.mt-c{border-radius:12px;background:rgba(255,255,255,.04);padding:10px 12px;display:flex;flex-direction:column;gap:6px}'
  +'.mt-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.mt-h b{font-weight:600}.mt-h span{font-size:12px;color:var(--secondary-text-color,#9aa3ad);font-variant-numeric:tabular-nums}.mt-h span.on{color:#ffb35c}'
  +'.mt-r{display:grid;grid-template-columns:22px 1fr 54px;align-items:center;gap:8px;font-size:12px}.mt-r span{color:var(--secondary-text-color,#9aa3ad)}.mt-r em{font-style:normal;text-align:right;font-variant-numeric:tabular-nums}'
  +'.mt-t{position:relative;height:12px;border-radius:6px;background:rgba(255,255,255,.07);overflow:hidden}.mt-t i{position:absolute;top:0;bottom:0;left:0;transition:width .6s ease,left .6s ease}'
  +'.mt-b{background:#ffa24c}.mt-o{background:#6aa8ff}.mt-o.hot{background:#ff6b5c}.mt-br{width:0;border-left:2px dashed #ff6b5c;z-index:1}'
  +'.mt-lg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;color:var(--secondary-text-color,#9aa3ad)}.mt-lg i{display:inline-block;width:10px;height:8px;border-radius:2px;margin-right:4px;vertical-align:middle}.mt-lg i.b{background:#ffa24c}.mt-lg i.o{background:#6aa8ff}.mt-lg i.r{width:0;height:10px;border-left:2px dashed #ff6b5c;border-radius:0}'
  +'.roc-hm button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}';
// 8.8.3: hm- (heating management), never ad-: ad blockers hide .ad-card, .ad-row, .ad-tabs … in shadow roots too
const ROC_HL_C={change:'#8fd9a6',cooking:'#ffc97a',overload:'#ff9b7a',tariff:'#6aa8ff',sensor:'#ffb877',manual:'#a3afbf',other:'#7d8590'};
function rocAdOpen(card,tab){
  if(!card||!card._hass)return;
  if(!rocAdAllowed(card._hass,card._config))return;
  rocAdClose(card);if(card._hp)rocHpClose(card);if(card._heat)rocHcClose(card);if(card._hs)rocHsClose(card);if(card._lc)rocLcClose(card);if(card._xp)rocXpClose(card);
  const sr=card.shadowRoot,wrap=sr&&sr.querySelector('.wrap');if(!wrap)return;
  const lang=rocHcLang(card._hass),T=function(k,v){return rocHcEsc(rocAdT(lang,k,v));};
  const bd=document.createElement('div');bd.className='roc-hm-bd';bd.addEventListener('click',function(){rocAdClose(card);});
  const el=document.createElement('div');el.className='roc-hm';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',rocAdT(lang,'title'));
  el.innerHTML='<style>'+ROC_AD_CSS+ROC_ST_CSS+ROC_AN_CSS+ROC_EX_CSS+'</style><div class="hm-hd"><h3>'+T('title')+'</h3><div class="hm-tabs" role="tablist"><button data-hm="tab" data-v="strategy" role="tab">'+rocHcEsc(rocStT(lang,'t_strat'))+'</button><button data-hm="tab" data-v="analysis" role="tab">'+rocHcEsc(rocAnT(lang,'t_an'))+'</button><button data-hm="tab" data-v="check" role="tab"></button><button data-hm="tab" data-v="log" role="tab">'+T('t_log')+'</button></div>'
    +'<button class="hm-x" data-hm="close" aria-label="'+T('close')+'">×</button></div><div class="hm-bd" data-hm-bd></div>';
  el.addEventListener('click',function(e){
    const b=e.target.closest&&e.target.closest('[data-hm]');if(!b)return;
    const k=b.getAttribute('data-hm'),A=card._ad;if(!A)return;
    if(k==='close')rocAdClose(card);
    else if(k==='tab'){A.tab=b.getAttribute('data-v');A.sig='';if(A.tab==='log'&&!A.log)rocHlLoad(card);if(A.tab==='strategy'&&(!A.st||Date.now()-(A.st.at||0)>600000))rocStLoad(card);if(A.tab==='analysis'&&(!A.an||Date.now()-(A.an.at||0)>600000))rocAnLoad(card);rocAdUpdate(card);}
    // 8.0.0-beta.2: the heating strategy (73-heat-strategy.js)
    else if(k==='st-reload')rocStLoad(card);
    else if(k==='st-auto')rocStAutoSave(card); // 8.0.0-beta.7
    else if(k==='st-edit'){A.stEdit=b.getAttribute('data-v')||'heater';A.stVal=null;A.stNote=null;A.sig='';rocAdUpdate(card);const i=A.el.querySelector('[data-st-in],[data-st-note]');if(i)try{i.focus();if(i.select)i.select();}catch(_){}}
    else if(k==='st-cancel'){A.stEdit=false;A.stVal=null;A.stNote=null;A.sig='';rocAdUpdate(card);}
    else if(k==='st-save')rocStSubmit(card);
    // 8.0.0-beta.4: the analysis (74-heat-analysis.js) — "what changed that day?"
    else if(k==='an-reload')rocAnLoad(card);
    else if(k==='an-note'){A.anNote=b.getAttribute('data-v');A.anText='';A.sig='';rocAdUpdate(card);const i=A.el.querySelector('[data-an-text]');if(i)try{i.focus();}catch(_){}}
    else if(k==='an-cancel'){A.anNote='';A.anText='';A.sig='';rocAdUpdate(card);}
    else if(k==='an-save')rocAnSubmit(card);
    else if(k==='an-excl')rocAnWrite(card,'exclude',{day:b.getAttribute('data-v')});
    // 8.0.0-beta.5: experiments (75-heat-experiment.js)
    else if(k==='ex-new'){A.exForm=true;A.exMsg='';A.sig='';rocAdUpdate(card);const i=A.el.querySelector('[data-ex-change]');if(i)try{i.focus();}catch(_){}}
    else if(k==='ex-cancel'){A.exForm=false;A.exMsg='';A.exChange='';A.sig='';rocAdUpdate(card);}
    else if(k==='ex-go'){if(!A.exBusy)rocExStart(card);}
    else if(k==='ex-stop'||k==='ex-keep'||k==='ex-revert')rocExDecide(card,k.slice(3));
    else if(k==='filter'){A.filter=b.getAttribute('data-v');A.sig='';rocAdUpdate(card);}
    else if(k==='ev'){A.sel=b.getAttribute('data-v');A.detail=true;A.sig='';rocAdUpdate(card);rocHlPhases(card);}
    else if(k==='back'){A.detail=false;A.sig='';rocAdUpdate(card);}
    else if(k==='dev'){const id=b.getAttribute('data-v');rocAdClose(card);if(id&&typeof card._execAct==='function')card._execAct({action:'navigate',navigation_path:'/config/devices/device/'+encodeURIComponent(id)});}
    else if(k==='reload'){A.log=null;A.ph={};rocHlLoad(card);}
  });
  // 8.0.0-beta.3: the strategy's forms keep what was typed across re-renders; a loop picked shows its flowmeter
  // 8.0.0-beta.7: the consumption charts' tip follows the pointer (a tap on a touch screen)
  el.addEventListener('pointermove',function(e){rocAnTip(el,e.target);});el.addEventListener('pointerdown',function(e){rocAnTip(el,e.target);});el.addEventListener('pointerleave',function(){rocAnTip(el,null);});
  el.addEventListener('input',function(e){const t=e.target,A=card._ad;if(!A||!t||!t.hasAttribute)return;
    if(t.hasAttribute('data-ex-change'))A.exChange=t.value;else if(t.hasAttribute('data-ex-room'))A.exRoom=t.value;else if(t.hasAttribute('data-ex-days'))A.exDays=t.value;
    else if(t.hasAttribute('data-an-text'))A.anText=t.value;else if(t.hasAttribute('data-st-in'))A.stVal=t.value;else if(t.hasAttribute('data-st-note'))A.stNote=t.value;
    else if(t.hasAttribute('data-st-room')){A.stRoom=t.value;A.stVal=null;A.sig='';rocAdUpdate(card);}});
  el.addEventListener('keydown',function(e){const t=e.target;if(e.key==='Enter'&&t&&t.hasAttribute&&(t.hasAttribute('data-st-in')||t.hasAttribute('data-st-note')))rocStSubmit(card);if(e.key==='Enter'&&t&&t.hasAttribute&&t.hasAttribute('data-an-text'))rocAnSubmit(card);if(e.key==='Enter'&&t&&t.hasAttribute&&t.hasAttribute('data-ex-change')&&card._ad&&!card._ad.exBusy)rocExStart(card);});
  rocPanelAttach(card,wrap,bd,el); // 7.9.3: pinned to the screen in portrait
  card._ad={el:el,bd:bd,lang:lang,tab:tab==='log'||tab==='strategy'||tab==='analysis'?tab:'check',filter:'all',sel:'',detail:false,log:null,err:'',ph:{},sig:''};
  if(!card._adKey){card._adKey=function(e){if(e.key==='Escape'&&card._ad)rocAdClose(card);};document.addEventListener('keydown',card._adKey);}
  if(card._ad.tab==='log')rocHlLoad(card);
  if(card._ad.tab==='strategy')rocStLoad(card);
  if(card._ad.tab==='analysis')rocAnLoad(card);
  rocAdUpdate(card);
  const x=el.querySelector('[data-hm="close"]');if(x)try{x.focus();}catch(_){}
}
function rocAdClose(card){
  const A=card&&card._ad;if(!A)return;
  if(A.el&&A.el.parentNode)A.el.parentNode.removeChild(A.el);
  if(A.bd&&A.bd.parentNode)A.bd.parentNode.removeChild(A.bd);
  card._ad=null;
  if(card._adKey){document.removeEventListener('keydown',card._adKey);card._adKey=null;}
}
function rocHlCtx(hass,cAll){
  const house=rocHpHouse(hass,cAll),L=rocAdLog(cAll),rooms={};
  rocHpRooms(cAll,null).forEach(function(r){rooms[r.entity]=rocHpName(hass,r);});
  return{mode:house.mode,tariff:house.tariff?house.tariff.entity:'',cooking:L.cooking,overload:L.overload,rooms:rooms,L:L};
}
// Reads the logbook of the last days (one call), then rebuilds the events.
function rocHlLoad(card){
  const A=card._ad;if(!A)return;
  const hass=card._hass;A.loading=true;A.err='';A.sig='';
  if(!hass||typeof hass.callWS!=='function'){A.loading=false;A.err='callWS';rocAdUpdate(card);return;}
  const L=rocAdLog(card._config),end=new Date(),start=new Date(end.getTime()-L.days*86400000);
  // 8.0.0-beta.3: the strategy's journal (a local calendar) joins the log as "changes"
  const SC=rocStCfg(hass,card._config);
  const jr=SC&&SC.journal?rocStJournal(hass,SC.journal,start.getTime(),end.getTime()+60000).catch(function(){return[];}):Promise.resolve([]);
  Promise.all([hass.callWS({type:'logbook/get_events',start_time:start.toISOString(),end_time:end.toISOString(),entity_ids:rocHlEntities(hass,card._config)}),jr]).then(function(res){
    if(card._ad!==A)return;
    const r=res[0];
    A.log=rocHlBuild(Array.isArray(r)?r:[],rocHlCtx(card._hass,card._config)).concat(rocHlChanges(res[1],SC,A.lang)).sort(function(a,b){return b.t-a.t;});A.loading=false;A.sig='';
    if(!A.sel&&A.log.length)A.sel=A.log[0].id;
    rocAdUpdate(card);rocHlPhases(card);
  }).catch(function(e){if(card._ad!==A)return;A.loading=false;A.err=String((e&&(e.message||e.code))||e);A.sig='';rocAdUpdate(card);});
  rocAdUpdate(card);
}
// The highest current of each phase during the selected pause (history), once per event.
function rocHlPhases(card){
  const A=card._ad;if(!A||!A.log)return;
  const ev=A.log.find(function(e){return e.id===A.sel;});if(!ev||ev.kind!=='pause'||A.ph[ev.id])return;
  const L=rocAdLog(card._config),hass=card._hass;
  if(L.phases.length<1||typeof hass.callWS!=='function')return;
  A.ph[ev.id]={loading:true};
  const end=isFinite(ev.end)?ev.end:Date.now();
  Promise.resolve(hass.callWS({type:'history/history_during_period',start_time:new Date(ev.t-30000).toISOString(),end_time:new Date(end).toISOString(),entity_ids:L.phases,minimal_response:true,no_attributes:true,significant_changes_only:false})).then(function(r){
    if(card._ad!==A)return;
    const mx=L.phases.slice(0,3).map(function(id){const rows=(r&&r[id])||[];let m=NaN;rows.forEach(function(x){const v=rocHcNum(x.s!=null?x.s:x.state);if(isFinite(v)&&!(v<=m))m=v;});return m;});
    A.ph[ev.id]={v:mx.some(isFinite)?mx:null};A.sig='';rocAdUpdate(card);
  }).catch(function(){if(card._ad!==A)return;A.ph[ev.id]={v:null};A.sig='';rocAdUpdate(card);});
}
function rocAdUpdate(card){
  const A=card._ad;if(!A)return;
  if(!A.el.isConnected){rocAdClose(card);return;}
  const hass=card._hass,lang=A.lang,cAll=card._config,T=function(k,v){return rocHcEsc(rocAdT(lang,k,v));};
  rocAdBoilerLoad(card);
  const ck=rocAdCheck(hass,cAll,lang,null,card._adBz);
  const nw=ck.checks.filter(function(c){return c.lvl==='warn'||c.lvl==='alert';}).length;
  const tb=A.el.querySelector('[data-v="check"]');
  const th=T('t_check')+(nw?'<b>'+nw+'</b>':'');rocHtml(tb,th);
  [].forEach.call(A.el.querySelectorAll('[data-hm="tab"]'),function(b){const on=b.getAttribute('data-v')===A.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
  let h='';
  if(A.tab==='strategy')h=rocStHtml(card);
  else if(A.tab==='analysis')h=rocAnHtml(card);
  else if(A.tab==='check'){
    h='<div class="hm-cards">'+ck.cards.map(function(c){return'<div class="hm-card"><h4>'+rocHcEsc(c.title)+'</h4>'+c.rows.map(function(r){return'<div class="hm-row"><span>'+rocHcEsc(r.k)+'</span><b class="'+r.c+'">'+rocHcEsc(r.v)+'</b></div>';}).join('')+'</div>';}).join('')+'</div>'
      +'<div class="hm-lbl">'+T('findings')+'</div><div>'+ck.checks.map(function(c){return'<div class="hm-ck '+c.lvl+'"><i>'+c.icon+'</i><div><b>'+rocHcEsc(c.title)+'</b>'+(c.text?'<span>'+rocHcEsc(c.text)+'</span>':'')+(c.links&&c.links.length&&c.lvl!=='ok'?'<div class="hm-lk">'+T('open_ha')+c.links.map(function(l){return'<button data-hm="dev" data-v="'+rocHcEsc(l.dev)+'">'+rocHcEsc(l.name)+' ↗</button>';}).join('')+'</div>':'')+'</div></div>';}).join('')+'</div>';
  }else h=rocHlHtml(card);
  if(h!==A.sig){A.sig=h;A.el.querySelector('[data-hm-bd]').innerHTML=h;}
  if(A.tab==='log')rocHlPhases(card);
}
function rocHlHtml(card){
  const A=card._ad,lang=A.lang,hass=card._hass,T=function(k,v){return rocHcEsc(rocAdT(lang,k,v));};
  const L=rocAdLog(card._config);
  const mt=rocHlMeters(lang,hass,L,rocHpHouse(hass,card._config)); // 7.5.1: live meters on top
  if(A.err)return mt+'<div class="hm-msg">'+T('err',{e:A.err})+'</div><button class="hl-back" data-hm="reload">'+T('reload')+'</button>';
  if(!A.log)return mt+'<div class="hm-msg">'+T('loading')+'</div>';
  const now=Date.now(),k=rocHlKpi(A.log,now);
  let h=mt+'<div class="hl-kpi"><div><span>'+T('k_n')+'</span><b>'+k.n+'</b></div><div><span>'+T('k_sum')+'</span><b>'+rocHcEsc(rocAdDur(lang,k.sum))+'</b></div><div><span>'+T('k_max')+'</span><b>'+rocHcEsc(rocAdDur(lang,k.max))+'</b></div></div>';
  const cnt={};A.log.forEach(function(e){cnt[e.type]=(cnt[e.type]||0)+1;});
  h+='<div class="hl-f">'+['all','change','cooking','overload','tariff','sensor','manual','other'].filter(function(f){return f==='all'||cnt[f];}).map(function(f){
    return'<button class="hm-chip'+(A.filter===f?' on':'')+'" data-hm="filter" data-v="'+f+'" aria-pressed="'+(A.filter===f)+'">'+T('f_'+f)+'<small>'+(f==='all'?A.log.length:cnt[f])+'</small></button>';}).join('')
    +'<button class="hm-chip" data-hm="reload" aria-label="'+T('reload')+'">↻</button></div>';
  const vis=A.log.filter(function(e){return A.filter==='all'||e.type===A.filter;});
  if(!vis.length)return h+'<div class="hm-msg">'+T('empty',{n:L.days})+'</div>';
  if(!vis.some(function(e){return e.id===A.sel;}))A.sel=vis[0].id;
  const wide=(A.el.clientWidth||0)>=700;
  const today=new Date(now).toDateString();
  let list='',day='';
  vis.forEach(function(e){
    const d=new Date(e.t),ds=d.toDateString();
    if(ds!==day){day=ds;const lbl=d.toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'});list+='<div class="hl-day">'+rocHcEsc(ds===today?rocAdT(lang,'today')+' · '+lbl:lbl)+'</div>';}
    const sub=rocHlSub(lang,e,now);
    list+='<button class="hl-ev'+(e.id===A.sel?' on':'')+'" data-hm="ev" data-v="'+e.id+'"><i style="background:'+ROC_HL_C[e.type]+'"></i><time>'+rocHcEsc(d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'})))+'</time><div><b>'+rocHcEsc(rocHlTitle(lang,e))+'</b>'+(sub?'<span>'+rocHcEsc(sub)+'</span>':'')+'</div></button>';
  });
  const ev=vis.find(function(e){return e.id===A.sel;});
  const dt=rocHlDetail(card,ev,L,now);
  if(wide)return h+'<div class="hl-main"><div>'+list+'</div>'+dt+'</div>';
  return h+(A.detail?'<button class="hl-back" data-hm="back">← '+T('back')+'</button>'+dt:'<div class="hl-main one"><div>'+list+'</div></div>');
}
function rocHlDetail(card,ev,L,now){
  const A=card._ad,lang=A.lang,hass=card._hass,T=function(k,v){return rocHcEsc(rocAdT(lang,k,v));};
  if(!ev)return'<div class="hl-dt"><div class="hm-msg">'+T('pick')+'</div></div>';
  const ctx=rocHlCtx(hass,card._config),f=function(t){return new Date(t).toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}));};
  const d=new Date(ev.t),when=d.toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'})+' '+f(ev.t)+(isFinite(ev.end)?' – '+f(ev.end):'');
  let h='<div class="hl-dt"><div class="w">'+rocHcEsc(when)+'</div><h4>'+rocHcEsc(rocHlTitle(lang,ev))+'</h4>';
  const sub=rocHlSub(lang,ev,now);if(sub)h+='<div class="w">'+rocHcEsc(sub)+'</div>';
  if(ev.msg&&ev.kind==='pause')h+='<p>'+rocHcEsc(ev.msg)+'</p>';
  if(ev.kind==='change')h+='<p>'+T(ev.j.type==='experiment'?'c_exp_x':ev.j.type==='point'?'c_point_x':(ev.j.type==='exclude'?'c_excl_x':(ev.j.auto?'c_auto_x':(ev.j.type==='note'?(ev.j.day?'c_day_x':'c_note_x'):'c_wait_x'))))+'</p>';
  if(ev.steps.length)h+='<div class="hm-lbl">'+T('steps')+'</div><div class="hl-st">'+ev.steps.map(function(s){const x=rocHlStep(lang,s,ctx,hass);return'<time>'+rocHcEsc(x.t)+'</time><div>'+rocHcEsc(x.what)+'<small>'+rocHcEsc(x.src)+'</small></div>';}).join('')+'</div>';
  if(ev.kind==='pause'){
    const P=A.ph[ev.id];
    let ph=null,lbl='phases';
    if(P&&P.v)ph=P.v;else if(!(P&&P.loading)&&ev.ph){ph=ev.ph;lbl='ph_msg';}
    if(ph)h+='<div class="hm-lbl">'+T(lbl)+'</div><div class="hl-ph">'+rocHlPhaseSvg(lang,ph,L)+'</div>'
      +(isFinite(L.boilerA)?'<div class="w">'+T('with_b',{v:rocHcFmt(lang,Math.max.apply(null,ph.map(function(x){return isFinite(x)?x:0;}))+L.boilerA)})+'</div>':'');
    else if(P&&P.loading)h+='<div class="w">'+T('ph_load')+'</div>';
  }
  return h+'</div>';
}
// ---- The quick heating mode (B, 7.5.0) — for phones and for everyone at home ---------------------
// One question per room: how warm. Four answers worked out from the room's usual temperature
// (heating.normal / the room's normal, 21.5 °C): warmer (+1 °C for 3 h, through VTherm's timed
// preset when the thermostat has the slot), usual, saving (−1.5 °C) and guard (heating.guard,
// 16 °C: no heating, only kept from cooling down). A sentence says what the floor does now — it
// heats, holds, saves, waits for the central mode, or runs on an estimate because its thermometer
// is silent; a line under it what the loop does (open how long of each cycle). At the bottom the
// house: "We are leaving" puts the central mode on Frost protection (a second tap confirms), and
// back. "More" opens the full controller (A).
// heating.simple decides when the `heating` action opens B instead of A: never (default), phone
// (a card or a screen narrower than 600 px) or always; view: simple | controller on the action wins.
const ROC_HS_STR={
  en:{how:'How warm do you want it',warm:'warmer for 3 hours',normal:'usual',eco:'saving',guard:'no heating, only guarding',more:'More',close:'Close',
    s_alert:'Heating on an estimate, without measuring.',x_alert:'The thermometer last reported {a}. Replace its battery or restart it.',
    s_guard:'No heating here now.',x_guard:'The heating starts only if it falls below {t}.',
    s_warm:'Warming up — about a degree warmer {eta}.',x_warm_eta:'in ~{t}',x_warm_slow:'in a while',x_warm:'Floor heating is slow, the change shows only later.',x_warm_end:'At {t} back to the previous temperature.',
    s_eco:'Saving — slowly down to {t}.',x_eco:'The floor keeps warming on its own for a few hours.',
    s_ok:'Warm, as it should be.',x_ok:'Holding {t}.',s_up:'Heating up to {t}.',x_up:'Now {c}.',s_hold:'Holding {t}.',
    s_pause:'The heating waits.',x_pause_central:'The central mode stopped it (high tariff, cooking or overload); it continues by itself.',x_pause_window:'A window is open.',x_pause:'Paused.',
    s_off:'The heating is off here.',x_off:'Pick a temperature to turn it on.',s_na:'The thermostat does not respond.',x_na:'Check it in Home Assistant.',
    f_full:'Loop open all the time',f_full_x:'The heater runs the whole cycle.',f_some:'Heating gently',f_some_x:'The loop is open {on} of every {cyc} minutes.',f_shut:'Loop closed',f_shut_x:'It opens again when the room falls to its target.',
    f_safety:'Safety mode',f_safety_x:'The loop runs at {pw} % so the room neither cools down nor overheats.',f_wait:'Loop waits',f_wait_x:'It opens as soon as the central mode lets it.',
    away:'We are leaving — the whole home on frost protection',away_sure:'Tap again to confirm',home:'We are home — heat as usual',away_on:'The whole home is on frost protection.'},
  cs:{how:'Kolik stupňů chceš',warm:'tepleji na 3 hodiny',normal:'běžně',eco:'úspora',guard:'netopit, jen hlídat',more:'Víc možností',close:'Zavřít',
    s_alert:'Topí se zatím odhadem, bez měření.',x_alert:'Teploměr se naposledy ozval {a}. Vyměň v něm baterii nebo ho restartuj.',
    s_guard:'Tady se teď netopí.',x_guard:'Topení naskočí jen kdyby teplota klesla pod {t}.',
    s_warm:'Přitápím, o stupeň tepleji bude {eta}.',x_warm_eta:'za ~{t}',x_warm_slow:'za chvíli',x_warm:'Podlahovka je pomalá – změna se projeví až za chvíli.',x_warm_end:'V {t} zpět na předchozí teplotu.',
    s_eco:'Šetřím, pomalu klesne na {t}.',x_eco:'Podlaha ještě pár hodin hřeje sama.',
    s_ok:'Je tu teplo, jak má být.',x_ok:'Drží se {t}.',s_up:'Ohřívám na {t}.',x_up:'Teď je {c}.',s_hold:'Drží se {t}.',
    s_pause:'Topení čeká.',x_pause_central:'Zastavil ho centrální režim (VT, vaření nebo přetížení); pokračuje samo.',x_pause_window:'Je otevřené okno.',x_pause:'Pozastaveno.',
    s_off:'Topení je tu vypnuté.',x_off:'Vyber teplotu a zapne se.',s_na:'Termostat neodpovídá.',x_na:'Zkontroluj ho v Home Assistantu.',
    f_full:'Okruh otevřený naplno',f_full_x:'Kotel topí celý cyklus.',f_some:'Topí mírně',f_some_x:'Okruh je otevřený {on} z každých {cyc} minut.',f_shut:'Okruh zavřený',f_shut_x:'Znovu se otevře, až teplota klesne k cíli.',
    f_safety:'Nouzový režim',f_safety_x:'Okruh jede na {pw} % výkonu, aby místnost nevychladla ani se nepřetopila.',f_wait:'Okruh čeká',f_wait_x:'Otevře se, jakmile ho centrální režim pustí.',
    away:'Odjíždíme – celý byt na útlum',away_sure:'Klepni znovu pro potvrzení',home:'Jsme doma – topit normálně',away_on:'Celý byt je na útlumu (proti mrazu).'},
};
function rocHsT(lang,k,v){const t=ROC_HS_STR[lang]||ROC_HS_STR.en;let s=t[k]!=null?t[k]:(ROC_HS_STR.en[k]!=null?ROC_HS_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
// B's settings for a thermostat (pure)
function rocHsCfg(cAll,entity){
  const H=cAll&&cAll.heating&&typeof cAll.heating==='object'?cAll.heating:{};
  const r=(Array.isArray(H.rooms)?H.rooms:[]).find(function(x){return x&&x.climate===entity;})||{};
  const nm=rocHcNum(r.normal),hn=rocHcNum(H.normal),g=rocHcNum(H.guard);
  const normal=isFinite(nm)?nm:(isFinite(hn)?hn:21.5);
  return{show:['never','phone','always'].indexOf(H.simple)>=0?H.simple:'never',normal:normal,warm:normal+1,eco:normal-1.5,guard:isFinite(g)?g:16};
}
// Which answer the thermostat's target is (pure): warm (only while it runs for a while) | normal | eco | guard | ''
function rocHsMode(t,c,timed){
  const eq=function(a,b){return isFinite(a)&&Math.abs(a-b)<0.05;};
  if(eq(t,c.warm)&&timed)return'warm';
  if(eq(t,c.normal))return'normal';if(eq(t,c.eco))return'eco';if(eq(t,c.guard))return'guard';
  return'';
}
// The sentence, its line and the loop's state (pure).
function rocHsText(lang,st,c,mode,tgt,now){
  now=now||Date.now();
  const T=function(k,v){return rocHsT(lang,k,v);},F=function(v){return rocHcFmt(lang,v)+' °C';};
  const m=rocHcModel(st),a=(st&&st.attributes)||{},ss=a.specific_states&&typeof a.specific_states==='object'?a.specific_states:{};
  const cf=a.configuration&&typeof a.configuration==='object'?a.configuration:{},sm=a.safety_manager&&typeof a.safety_manager==='object'?a.safety_manager:{};
  const lt=Date.parse(ss.last_temperature_datetime||''),lim=(rocHcNum(sm.safety_delay_min)>0?rocHcNum(sm.safety_delay_min):60)*60000;
  const o={alert:false,s:'',x:'',ft:'',fx:''};
  if(m.na){o.s=T('s_na');o.x=T('x_na');return o;}
  if(m.safety||!isFinite(m.cur)||(isFinite(lt)&&now-lt>lim)){o.alert=true;o.s=T('s_alert');o.x=T('x_alert',{a:rocAdAgo(lang,lt,now)});}
  else if(m.pause){o.s=T('s_pause');o.x=T(/central/.test(m.reason)?'x_pause_central':(/window/.test(m.reason)?'x_pause_window':'x_pause'));}
  else if(!m.on){o.s=T('s_off');o.x=T('x_off');}
  else if(mode==='guard'){o.s=T('s_guard');o.x=T('x_guard',{t:F(c.guard)});}
  else if(mode==='warm'){
    const eta=isFinite(m.slope)&&m.slope>0.05&&isFinite(m.cur)&&tgt>m.cur?T('x_warm_eta',{t:rocHcDur(lang,(tgt-m.cur)/m.slope*60)}):T('x_warm_slow');
    o.s=T('s_warm',{eta:eta});
    const d=m.timed?new Date(m.timed):null;
    o.x=d&&!isNaN(d)?T('x_warm_end',{t:d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}))}):T('x_warm');
  }
  else if(mode==='eco'&&isFinite(m.cur)&&m.cur>tgt+0.15){o.s=T('s_eco',{t:F(tgt)});o.x=T('x_eco');}
  else if(isFinite(m.cur)&&isFinite(tgt)&&m.cur<tgt-0.3){o.s=T('s_up',{t:F(tgt)});o.x=T('x_up',{c:F(m.cur)});}
  else if(mode==='normal'||mode==='eco'){o.s=T('s_ok');o.x=T('x_ok',{t:F(tgt)});}
  else{o.s=T('s_hold',{t:F(tgt)});o.x='';}
  // the loop
  const pw=isFinite(m.pw)?m.pw:(m.action==='heating'?100:0),cyc=rocHcNum(cf.cycle_min);
  if(m.safety){o.ft=T('f_safety');o.fx=T('f_safety_x',{pw:Math.round(pw)});}
  else if(m.pause){o.ft=T('f_wait');o.fx=T('f_wait_x');}
  else if(!m.on){o.ft='';o.fx='';}
  else if(pw>=99){o.ft=T('f_full');o.fx=T('f_full_x');}
  else if(pw>0.5){o.ft=T('f_some');o.fx=isFinite(cyc)&&cyc>0?T('f_some_x',{on:Math.max(1,Math.round(pw/100*cyc)),cyc:Math.round(cyc)}):rocHcT(lang,'heat_pw',{pw:Math.round(pw)});}
  else{o.ft=T('f_shut');o.fx=T('f_shut_x');}
  return o;
}
// The `heating` action: B, A or the administration, by view and heating.simple.
function rocHeatOpen(card,entity,view){
  if(!card||!card._hass)return;
  if(view==='house'){rocHpOpen(card);return;} // 7.9.0: the house panel, from anywhere (the overview dock)
  if(view==='check'||view==='log'||view==='strategy'||view==='analysis'){if(rocAdAllowed(card._hass,card._config))rocAdOpen(card,view);else console.warn('[room-overlay-card] heating '+view+': for admins only');return;}
  const rooms=rocHpRooms(card._config,rocFpCfgAny(card._config,card._roomIdx));
  if(!entity&&rooms.length)entity=rooms[0].entity;
  if(!entity)return;
  if(view==='controller'){rocHcOpen(card,entity);return;}
  const c=rocHsCfg(card._config,entity);
  const wrap=card.shadowRoot&&card.shadowRoot.querySelector('.wrap'),w=wrap&&wrap.clientWidth;
  const phone=(w&&w<600)||(typeof window!=='undefined'&&window.innerWidth&&window.innerWidth<600);
  if(view==='simple'||c.show==='always'||(c.show==='phone'&&phone))rocHsOpen(card,entity);else rocHcOpen(card,entity);
}
const ROC_HS_CSS='.roc-hs{position:absolute;z-index:411;top:0;right:0;bottom:0;width:min(400px,94%);box-sizing:border-box;overflow-y:auto;background:#0b0e13;color:var(--primary-text-color,#f2f3f5);border-radius:14px 0 0 14px;box-shadow:-8px 0 30px rgba(0,0,0,.45);display:flex;flex-direction:column;font:15px/1.4 var(--paper-font-body1_-_font-family,system-ui,sans-serif);}'
  +'.roc-hs.hs-bottom{top:auto;left:0;width:auto;max-height:94%;border-radius:14px 14px 0 0;}'
  +'.hs-hero{padding:12px 18px 22px;display:flex;flex-direction:column;gap:8px;background:radial-gradient(120% 80% at 50% 110%,rgba(255,150,60,.35) 0%,rgba(255,120,40,.08) 45%,rgba(11,14,19,0) 75%),linear-gradient(180deg,#1c2433 0%,#121722 70%,#0b0e13 100%)}'
  +'.hs-hero.al{background:linear-gradient(180deg,#2a1d12 0%,#1a140f 60%,#0b0e13 100%)}'
  +'.hs-top{display:flex;align-items:center;gap:8px}.hs-tabs{display:flex;gap:6px;flex:1;min-width:0;overflow-x:auto}'
  +'.hs-tabs button{min-height:36px;border-radius:18px;border:1px solid rgba(255,255,255,.12);background:rgba(11,14,19,.45);color:inherit;font:inherit;font-size:13px;padding:0 14px;cursor:pointer;white-space:nowrap}.hs-tabs button.on{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.45)}'
  +'.hs-x{background:none;border:0;color:inherit;width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:22px;line-height:1;flex:none}'
  +'.hs-cur{font-size:64px;font-weight:300;line-height:1;font-variant-numeric:tabular-nums;text-align:center;margin-top:10px}.hs-cur span{font-size:26px;vertical-align:top;margin-left:2px}'
  +'.hs-s{font-size:18px;font-weight:600;text-align:center}.hs-hero.al .hs-s{color:#ffb877}.hs-x2{font-size:13px;text-align:center;color:var(--secondary-text-color,#9aa3ad)}.hs-x2:empty{display:none}'
  +'.hs-body{padding:14px 18px 18px;display:flex;flex-direction:column;gap:12px}.hs-lbl{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.hs-modes{display:grid;grid-template-columns:1fr 1fr;gap:8px}.hs-modes button{min-height:64px;border-radius:12px;border:1px solid #253041;background:#121820;color:inherit;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}'
  +'.hs-modes button b{font-size:20px;font-weight:600;font-variant-numeric:tabular-nums}.hs-modes button small{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}.hs-modes button.on{background:rgba(255,162,76,.16);border-color:#ffa24c}'
  +'.hs-ft{border-radius:12px;background:#121820;padding:10px 14px}.hs-ft:empty{display:none}.hs-ft b{display:block;font-weight:600}.hs-ft span{font-size:13px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.hs-away{min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:none;color:inherit;font:inherit;cursor:pointer;padding:0 12px}.hs-away.sure{border-color:#ffa24c;color:#ffd0a0}.hs-away.home{border-color:#6aa8ff}'
  +'.hs-on{font-size:13px;color:#9ec5ff;text-align:center}.hs-on:empty{display:none}'
  +'.hs-more{align-self:center;background:none;border:0;color:var(--secondary-text-color,#9aa3ad);font:inherit;font-size:13px;text-decoration:underline;cursor:pointer;min-height:36px}'
  +'.roc-hs button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}';
function rocHsOpen(card,entity){
  if(!card||!entity||!card._hass)return;
  rocHsClose(card);if(card._heat)rocHcClose(card);if(card._hp)rocHpClose(card);if(card._ad)rocAdClose(card);if(card._lc)rocLcClose(card);if(card._xp)rocXpClose(card);
  const sr=card.shadowRoot,wrap=sr&&sr.querySelector('.wrap');if(!wrap)return;
  const lang=rocHcLang(card._hass),T=function(k,v){return rocHcEsc(rocHsT(lang,k,v));};
  const bd=document.createElement('div');bd.className='roc-hc-bd'+(card._fpActive?' hc-lite':'');bd.addEventListener('click',function(){rocHsClose(card);});
  const el=document.createElement('div');el.className='roc-hs'+(wrap.clientWidth&&wrap.clientWidth<600?' hs-bottom':'');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  el.innerHTML='<style>'+ROC_HS_CSS+'</style><div class="hs-hero" data-hs-hero><div class="hs-top"><div class="hs-tabs" data-hs-tabs></div><button class="hs-x" data-hs="close" aria-label="'+T('close')+'">×</button></div>'
    +'<div class="hs-cur" data-hs-cur></div><div class="hs-s" data-hs-s></div><div class="hs-x2" data-hs-x></div></div>'
    +'<div class="hs-body"><div class="hs-lbl">'+T('how')+'</div><div class="hs-modes" data-hs-modes></div><div class="hs-ft" data-hs-ft></div>'
    +'<div class="hs-on" data-hs-on></div><button class="hs-away" data-hs="away"></button><button class="hs-more" data-hs="more">'+T('more')+'</button></div>';
  el.addEventListener('click',function(e){
    const b=e.target.closest&&e.target.closest('[data-hs]');if(!b)return;
    const k=b.getAttribute('data-hs'),B=card._hs;if(!B)return;
    if(k==='close')rocHsClose(card);
    else if(k==='room'){B.entity=b.getAttribute('data-v');B.pend='';B.sig='';rocHsUpdate(card);if(card._fpInst&&card._fpInst.setFocus)card._fpInst.setFocus(B.entity);}
    else if(k==='mode')rocHsPick(card,b.getAttribute('data-v'));
    else if(k==='more'){const ent=B.entity;rocHsClose(card);rocHcOpen(card,ent);}
    else if(k==='away')rocHsAway(card);
  });
  rocPanelAttach(card,wrap,bd,el); // 7.9.3: pinned to the screen in portrait
  card._hs={el:el,bd:bd,lang:lang,entity:entity,pend:'',pendT:0,sure:0,sig:''};
  if(!card._hsKey){card._hsKey=function(e){if(e.key==='Escape'&&card._hs)rocHsClose(card);};document.addEventListener('keydown',card._hsKey);}
  rocHsUpdate(card);
  if(card._fpInst&&card._fpInst.setFocus)card._fpInst.setFocus(entity);
  const x=el.querySelector('[data-hs="close"]');if(x)try{x.focus();}catch(_){}
}
function rocHsClose(card){
  const B=card&&card._hs;if(!B)return;
  clearTimeout(B.st);
  if(B.el&&B.el.parentNode)B.el.parentNode.removeChild(B.el);
  if(B.bd&&B.bd.parentNode)B.bd.parentNode.removeChild(B.bd);
  card._hs=null;
  if(card._fpInst&&card._fpInst.setFocus)card._fpInst.setFocus('');
  if(card._hsKey){document.removeEventListener('keydown',card._hsKey);card._hsKey=null;}
}
function rocHsPick(card,mode){
  const B=card._hs;if(!B)return;
  const hass=card._hass,c=rocHsCfg(card._config,B.entity),st=hass.states[B.entity],m=rocHcModel(st);
  const t=c[mode];if(!isFinite(t))return;
  B.pend=mode;B.pendT=Date.now();B.sig='';rocHsUpdate(card);
  const go=function(){return rocHcCommit(hass,B.entity,t,mode==='warm'?'3h':'always',rocHcCfg(card._config,B.entity),m);};
  const p=!m.on&&!m.pause?Promise.resolve(hass.callService('climate','set_hvac_mode',{entity_id:B.entity,hvac_mode:'heat'})).then(go):go();
  p.catch(function(e){console.warn('[room-overlay-card] heating',e);});
}
// The house: Frost protection while away (second tap within 4 s), back to Heat only / Auto.
function rocHsAway(card){
  const B=card._hs;if(!B)return;
  const hass=card._hass,house=rocHpHouse(hass,card._config),ms=house.mode&&hass.states[house.mode];if(!ms)return;
  const opts=(ms.attributes&&ms.attributes.options)||[];
  if(ms.state==='Frost protection'){const back=opts.indexOf('Heat only')>=0?'Heat only':'Auto';hass.callService('select','select_option',{entity_id:house.mode,option:back});return;}
  if(!B.sure||Date.now()-B.sure>4000){B.sure=Date.now();B.sig='';rocHsUpdate(card);clearTimeout(B.st);B.st=setTimeout(function(){if(card._hs===B){B.sure=0;B.sig='';rocHsUpdate(card);}},4000);return;}
  B.sure=0;clearTimeout(B.st);
  hass.callService('select','select_option',{entity_id:house.mode,option:'Frost protection'});
}
function rocHsUpdate(card){
  const B=card._hs;if(!B)return;
  if(!B.el.isConnected){rocHsClose(card);return;}
  const hass=card._hass,S=hass.states,lang=B.lang,T=function(k,v){return rocHcEsc(rocHsT(lang,k,v));};
  const rooms=rocHpRooms(card._config,rocFpCfgAny(card._config,card._roomIdx));
  if(!rooms.some(function(r){return r.entity===B.entity;}))rooms.unshift({entity:B.entity,name:rocHcCfg(card._config,B.entity).name});
  const st=S[B.entity],m=rocHcModel(st),c=rocHsCfg(card._config,B.entity);
  let mode=rocHsMode(m.target,c,!!m.timed);
  // a picked answer shows at once; it counts as arrived once the thermostat reports it (or after 15 s)
  if(B.pend&&(mode===B.pend||Date.now()-B.pendT>15000))B.pend='';
  if(B.pend)mode=B.pend;
  const tgt=B.pend?c[B.pend]:m.target;
  const tx=rocHsText(lang,st,c,mode,tgt);
  const house=rocHpHouse(hass,card._config),ms=house.mode&&S[house.mode],opts=ms&&Array.isArray(ms.attributes&&ms.attributes.options)?ms.attributes.options:[];
  const H=card._config.heating&&typeof card._config.heating==='object'?card._config.heating:{};
  const away=!!ms&&opts.indexOf('Frost protection')>=0&&H.away!==false;
  const frost=!!ms&&ms.state==='Frost protection';
  const nm=rocHpName(hass,rooms.find(function(r){return r.entity===B.entity;})||{entity:B.entity});
  const sig=[B.entity,mode,tgt,m.cur,tx.s,tx.x,tx.ft,tx.fx,away,frost,B.sure,rooms.length].join('|');
  if(sig===B.sig)return;B.sig=sig;
  B.el.setAttribute('aria-label',nm);
  const q=function(s){return B.el.querySelector(s);};
  q('[data-hs-hero]').classList.toggle('al',tx.alert);
  q('[data-hs-tabs]').innerHTML=rooms.length>1?rooms.map(function(r){const on=r.entity===B.entity;return'<button data-hs="room" data-v="'+rocHcEsc(r.entity)+'"'+(on?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+rocHcEsc(rocHpName(hass,r))+'</button>';}).join(''):'<span style="font-weight:600">'+rocHcEsc(nm)+'</span>';
  q('[data-hs-cur]').innerHTML=tx.alert||!isFinite(m.cur)?'—':rocHcEsc(rocHcFmt(lang,m.cur))+'<span>°C</span>';
  q('[data-hs-s]').textContent=tx.s;q('[data-hs-x]').textContent=tx.x;
  q('[data-hs-modes]').innerHTML=['warm','normal','eco','guard'].map(function(k){return'<button data-hs="mode" data-v="'+k+'"'+(mode===k?' class="on" aria-pressed="true"':' aria-pressed="false"')+'><b>'+rocHcEsc(rocHcFmt(lang,c[k]))+' °C</b><small>'+T(k)+'</small></button>';}).join('');
  q('[data-hs-ft]').innerHTML=tx.ft?'<b>'+rocHcEsc(tx.ft)+'</b><span>'+rocHcEsc(tx.fx)+'</span>':'';
  q('[data-hs-on]').textContent=frost?rocHsT(lang,'away_on'):'';
  const ab=q('[data-hs="away"]');ab.style.display=away?'':'none';
  ab.className='hs-away'+(frost?' home':(B.sure?' sure':''));ab.textContent=rocHsT(lang,frost?'home':(B.sure?'away_sure':'away'));
}
// ---- Heating strategy (8.0.0-beta.2, HEATING_STRATEGY_PLAN.md) -----------------------------------
// Is the heater's flow temperature right? One flow temperature serves every loop, so the most
// demanding evaluated room — the bottleneck — decides. The measure is the share of the ALLOWED
// heating time a loop heats: time the heating may not run (VTherm's central mode Stopped by the
// tariff block, cooking, overload) is left out. The loop's heating comes from VTherm's own
// power-percent sensor (any VTherm type; time in safety mode is left out — it runs a fixed share),
// the room temperature from its EMA sensor. The verdict
// is a plain sentence: raise / lower / right / on the edge / wait (settle_days after a change) /
// "the water is not what limits it" (a room below target that did not use all the allowed time).
// The journal is a Home Assistant local calendar (heating.strategy.journal): one event per entry,
// machine data in the description after `roc-heating:` (JSON, v1). The tab lives in the heating
// administration (admins only). Everything here only reads, except "I changed the heater", which
// sets the flow helper and writes one journal event.
const ROC_ST_DEF={lower_below:60,ideal_to:90,raise_above:95,tolerance:0.3,settle_days:3,step_lower:1,step_raise:2,frost_delta:2,signature_days:21};
// 8.3.0: from this many hours below its target a room is judged by how it heated THEN, not by the window's average:
// a mild day in the window hid two days at full power
const ROC_ST_LOW_H=6;
const ROC_ST_PFX='roc-heating:';
const ROC_ST_STR={
  en:{t_strat:'Strategy',setup:'The heating strategy is not set up. In the Studio: Heating › Strategy › Use the heating strategy.',
    loading:'Reading the last days…',err:'Could not read the history: {e}',reload:'Reload',
    v_raise:'Raise the flow temperature',v_lower:'You can lower the flow temperature',v_hold:'The flow temperature is right',v_edge:'Right, but on the edge',v_settle:'Wait — evaluating',v_nodata:'Not enough data yet',v_short:'The water is not what limits it',
    x_short:'{r} is {d} below its target but heated only {p} of the allowed time — its thermostat still has reserve. A warmer heater would not help it.',
    short_x:'Look at the room in the Settings check (safety mode, learning).',
    x_raise:'{r} heated {p} of the time the heating could run and is still {d} below its target. The water from the heater is not enough for it.',
    x_lower:'Every room held its target and the most demanding one, {r}, heated only {p} of the allowed time. The water is warmer than needed.',
    x_hold:'{r} needs the most heat and heats {p} of the allowed time; every room holds its target.',
    x_edge:'{r} heats {p} of the allowed time and still holds its target — little reserve if it gets colder.',
    x_raise_low:'{r} was below its target for {h} when the heating could run, heated {p} of that time and is still {d} short on average. The water from the heater is not enough for it.',
    x_edge_low:'{r} holds its target on average, but was below it for {h} and heated {p} of that time — it has no reserve if it gets colder.',
    x_short_low:'{r} is {d} below its target, but while it was below, it heated only {p} of the allowed time — its thermostat still has reserve. A warmer heater would not help it.',
    x_settle:'The heater was changed {when}. The floor settles and the thermostats relearn — the verdict comes {until}.',
    x_nodata:'So far the heating could run only {h}. The verdict needs at least half a day.',
    a_raise:'Raise it by {s}{ft}.',a_lower:'Lower it by {s}{ft}.',a_hold:'Change nothing.',a_settle:'Change nothing until then.',from_to:' — from {a} to {b} °C',
    others:'The other rooms are throttled by their own thermostats, so comfort stays everywhere.',
    bott:'bottleneck',role_passive:'measured only',role_excluded:'left out',off:'off',
    c_rooms:'How much the rooms heat',c_rooms_x:'Share of the time the heating could run · {w}',c_out:'Outside',now:'Now',mean:'Average',
    c_flow:'Heater flow temperature',c_last:'Last change',none_yet:'none yet',changed:'I changed the heater',save:'Save',cancel:'Cancel',
    flow_unknown:'not entered',flow_from:'from {e}',legend:'below {l} % warmer than needed · {l}–{i} % ideal · above {r} % below target: not enough heat',
    temp_v:'{c} / {t} °C',w_since:'since {d}',w_last:'last {n}',settle_n:'day {d} of {n}',j_heater:'Heater · flow {v} °C',
    j_manifold:'Manifold · {r} {v} l/min',j_note:'Note · {x}',j_auto:' (changed outside the card)',
    j_room_t:'{r}: {a} → {b} °C',j_room_on:'turned on',j_room_off:'turned off',j_room_sys:' (an automation)',
    au_h:'Room changes in the journal',au_x:'Every change of a room\'s target temperature and every turning off / on by hand goes into the journal — from the card, the app or an automation. A Home Assistant automation does it, so nothing is missed while the card is closed.',
    au_none:'Not set up yet.',au_ok:'On — the automation writes them.',au_stale:'The automation is out of date (the rooms or the journal changed).',au_off:'The automation is turned off in Home Assistant.',au_err:'The automation could not be saved: {e}',
    au_make:'Set it up',au_upd:'Update it',au_busy:'Saving…',au_alias:'Room Card · heating journal · room changes',
    au_desc:'Made by the Room Card card (Heating › Strategy). Writes every change of a room\'s target temperature and every turning off / on by hand into the heating journal. Do not edit it — the card rewrites it when the rooms change.',manifold:'I changed the manifold',note:'Note',note_ph:'What changed? (a rug, a window…)',loop:'Loop',lmin:'Flow (l/min)',
    s_raise:'raise {s}',s_lower:'lower {s}',s_hold:'right',s_edge:'on the edge',s_settle:'evaluating',s_short:'check a room',no_journal:'The journal calendar {e} is missing — repair it in the Studio.'},
  cs:{t_strat:'Strategie',setup:'Strategie topení není nastavená. Ve Studiu: Topení › Strategie › Použít strategii topení.',
    loading:'Načítám poslední dny…',err:'Historii se nepodařilo načíst: {e}',reload:'Načíst znovu',
    v_raise:'Zvyš výstupní teplotu',v_lower:'Výstupní teplotu můžeš snížit',v_hold:'Výstupní teplota je správně',v_edge:'Správně, ale na hraně',v_settle:'Počkej — hodnotím',v_nodata:'Zatím málo dat',v_short:'Voda tu není ta brzda',
    x_short:'{r} je {d} pod cílem, ale topila jen {p} povoleného času — její termostat má ještě rezervu. Teplejší voda z kotle by jí nepomohla.',
    short_x:'Podívej se na ni v Kontrole nastavení (nouzový režim, učení).',
    x_raise:'{r} topila {p} času, kdy topení smělo běžet, a stejně je {d} pod cílem. Voda z kotle jí nestačí.',
    x_lower:'Všechny místnosti držely cíl a ta nejnáročnější, {r}, topila jen {p} povoleného času. Voda je teplejší, než je potřeba.',
    x_hold:'{r} potřebuje nejvíc tepla a topí {p} povoleného času; všechny místnosti drží cíl.',
    x_edge:'{r} topí {p} povoleného času a cíl ještě drží — při větším mrazu nemá rezervu.',
    x_raise_low:'{r} byla v době, kdy se smělo topit, {h} pod cílem. Z toho topila {p} a v průměru jí pořád chybí {d}. Voda z kotle jí nestačí.',
    x_edge_low:'{r} v průměru cíl drží, ale {h} byla pod ním a z toho topila {p} — při větším mrazu nemá rezervu.',
    x_short_low:'{r} je {d} pod cílem, ale když pod ním byla, topila jen {p} povoleného času — její termostat má ještě rezervu. Teplejší voda z kotle by jí nepomohla.',
    x_settle:'Kotel byl změněn {when}. Podlaha se ustaluje a termostaty se přeučují — verdikt bude {until}.',
    x_nodata:'Topení zatím smělo běžet jen {h}. Verdikt potřebuje aspoň půl dne.',
    a_raise:'Zvyš ji o {s}{ft}.',a_lower:'Sniž ji o {s}{ft}.',a_hold:'Nic neměň.',a_settle:'Do té doby nic neměň.',from_to:' — z {a} na {b} °C',
    others:'Ostatní místnosti si přiškrtí jejich termostaty, komfort zůstane všude.',
    bott:'úzké hrdlo',role_passive:'jen měřená',role_excluded:'vyřazená',off:'vypnuto',
    c_rooms:'Kolik místnosti topí',c_rooms_x:'Podíl času, kdy topení smělo běžet · {w}',c_out:'Venku',now:'Teď',mean:'Průměr',
    c_flow:'Výstupní teplota kotle',c_last:'Poslední změna',none_yet:'zatím žádná',changed:'Změnil jsem kotel',save:'Uložit',cancel:'Zrušit',
    flow_unknown:'nezadáno',flow_from:'z {e}',legend:'pod {l} % zbytečně teplá voda · {l}–{i} % ideál · nad {r} % a pod cílem: málo tepla',
    temp_v:'{c} / {t} °C',w_since:'od {d}',w_last:'posledních {n}',settle_n:'den {d} z {n}',j_heater:'Kotel · výstup {v} °C',
    j_manifold:'Rozdělovač · {r} {v} l/min',j_note:'Poznámka · {x}',j_auto:' (změněno mimo kartu)',
    j_room_t:'{r}: {a} → {b} °C',j_room_on:'zapnuto',j_room_off:'vypnuto',j_room_sys:' (automatizace)',
    au_h:'Změny místností v deníku',au_x:'Každá změna cílové teploty místnosti a každé ruční vypnutí / zapnutí se zapíše do deníku — z karty, z aplikace i z automatizace. Zapisuje to automatizace v Home Assistantu, takže se nic neztratí, ani když je karta zavřená.',
    au_none:'Zatím není nastaveno.',au_ok:'Zapnuto — zapisuje automatizace.',au_stale:'Automatizace je zastaralá (změnily se místnosti nebo deník).',au_off:'Automatizace je v Home Assistantu vypnutá.',au_err:'Automatizaci se nepodařilo uložit: {e}',
    au_make:'Nastavit',au_upd:'Aktualizovat',au_busy:'Ukládám…',au_alias:'Room Card · deník topení · změny místností',
    au_desc:'Vytvořila karta Room Card (Topení › Strategie). Zapisuje do deníku topení každou změnu cílové teploty místnosti a každé ruční vypnutí / zapnutí. Neupravuj ji — karta ji při změně místností přepíše.',manifold:'Změnil jsem rozdělovač',note:'Poznámka',note_ph:'Co se změnilo? (koberec, okno…)',loop:'Okruh',lmin:'Průtok (l/min)',
    s_raise:'zvyš o {s}',s_lower:'sniž o {s}',s_hold:'správně',s_edge:'na hraně',s_settle:'hodnotím',s_short:'zkontroluj místnost',no_journal:'Kalendář deníku {e} chybí — oprav to ve Studiu.'}
};
// plural forms through Intl.PluralRules (1 den / 2 dny / 5 dní)
const ROC_ST_PL={en:{day:{one:'{n} day',other:'{n} days'},hour:{one:'{n} hour',other:'{n} hours'}},
  cs:{day:{one:'{n} den',few:'{n} dny',many:'{n} dne',other:'{n} dní'},hour:{one:'{n} hodina',few:'{n} hodiny',many:'{n} hodiny',other:'{n} hodin'}}};
function rocStT(lang,k,v){const t=ROC_ST_STR[lang]||ROC_ST_STR.en;let s=t[k]!=null?t[k]:(ROC_ST_STR.en[k]!=null?ROC_ST_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
function rocStPl(lang,unit,n){
  const T=(ROC_ST_PL[lang]||ROC_ST_PL.en)[unit]||ROC_ST_PL.en[unit];let c='other';
  try{c=new Intl.PluralRules(lang).select(n);}catch(_){c=n===1?'one':'other';}
  return(T[c]||T.other).split('{n}').join(n.toLocaleString(lang,{maximumFractionDigits:1}));
}
// heating.strategy → a resolved setup, or null when the strategy is not set up (pure)
function rocStCfg(hass,cAll){
  const H=cAll&&cAll.heating&&typeof cAll.heating==='object'?cAll.heating:{},S=H.strategy;
  if(!S||typeof S!=='object')return null;
  const n=function(k){const v=rocHcNum(S[k]);return isFinite(v)?v:ROC_ST_DEF[k];};
  const house=rocHpHouse(hass,cAll);
  let bl=null;
  if(S.blocked&&typeof S.blocked==='object'&&S.blocked.entity)bl={entity:String(S.blocked.entity),state:String(S.blocked.state!=null?S.blocked.state:'Stopped')};
  else if(typeof S.blocked==='string'&&S.blocked)bl={entity:S.blocked,state:'Stopped'};
  else if(S.blocked!==false&&house.mode)bl={entity:house.mode,state:'Stopped'};
  const roles={};
  (Array.isArray(S.rooms)?S.rooms:[]).forEach(function(r){if(r&&typeof r==='object'&&r.climate)roles[String(r.climate)]=String(r.role||'evaluated');else if(typeof r==='string'&&r)roles[r]='evaluated';});
  const rooms=rocHpRooms(cAll,null).map(function(r){const ro=roles[r.entity];return{entity:r.entity,name:rocHpName(hass,r),role:ro==='passive'||ro==='excluded'?ro:'evaluated'};});
  const fm={};(Array.isArray(S.rooms)?S.rooms:[]).forEach(function(r){if(r&&typeof r==='object'&&r.climate&&typeof r.flowmeter==='string'&&r.flowmeter)fm[String(r.climate)]=r.flowmeter;});
  rooms.forEach(function(r){r.flowmeter=fm[r.entity]||'';});
  return{flow:typeof S.flow==='string'?S.flow:'',journal:typeof S.journal==='string'?S.journal:'',outdoor:typeof S.outdoor==='string'?S.outdoor:'',blocked:bl,rooms:rooms,boiler:house.boiler||'',relay:house.relay||'',phases:rocAdLog(cAll).boilerPhases,
    energy:typeof S.energy==='string'?S.energy:'',forecast:typeof S.forecast==='string'?S.forecast:'',frost:n('frost_delta'),sigDays:Math.max(3,n('signature_days')), // 8.0.0-beta.4
    lower:n('lower_below')/100,ideal:n('ideal_to')/100,raise:n('raise_above')/100,tol:n('tolerance'),settle:Math.max(0.5,n('settle_days')),stepL:n('step_lower'),stepR:n('step_raise'),
    lowerP:n('lower_below'),idealP:n('ideal_to'),raiseP:n('raise_above')};
}
// a sensor of the same device as the thermostat (VTherm: <name>_power_percent, <name>_ema_temperature)
function rocStSib(hass,climate,re){
  const E=(hass&&hass.entities)||{},e=E[climate],dev=e&&e.device_id;if(!dev)return'';
  return Object.keys(E).find(function(id){return id!==climate&&E[id]&&E[id].device_id===dev&&re.test(id);})||'';
}
// history rows (compressed {s,lu} or full {state,last_updated}) → [[ms, value]] sorted
function rocStRows(rows,num){
  return(Array.isArray(rows)?rows:[]).map(function(x){
    const t=x.lu!=null?x.lu*1000:Date.parse(x.last_updated||x.last_changed||'');const s=x.s!=null?x.s:x.state;
    return[t,num?rocHcNum(s):String(s)];
  }).filter(function(p){return isFinite(p[0]);}).sort(function(a,b){return a[0]-b[0];});
}
function rocStAt(s,t){let v;for(let i=0;i<s.length&&s[i][0]<=t;i++)v=s[i][1];return v;}
// one journal event → {t, type, …} or null (only ours, v1)
function rocStParse(ev){
  const d=String(ev&&ev.description||'');if(d.indexOf(ROC_ST_PFX)!==0)return null;
  let o=null;try{o=JSON.parse(d.slice(ROC_ST_PFX.length));}catch(_){return null;}
  const t=Date.parse(ev.start&&ev.start.dateTime?ev.start.dateTime:ev.start);
  if(!o||typeof o!=='object'||!isFinite(t))return null;
  return Object.assign({},o,{t:t,summary:String(ev.summary||'')});
}
// Each room's share of the allowed time and how far below its target it stayed, over [ws, now]
// (pure; 8.0.0-beta.5: also the experiments' before / after). inp: as rocStCompute's.
function rocStWindow(inp,ws,now){
  const C=inp.cfg;
  const bl=inp.blocked||[],blockedState=C.blocked&&C.blocked.state;
  const allowed=function(t){if(!blockedState||!bl.length)return true;const s=rocStAt(bl,t);return s===undefined||s!==blockedState;};
  const bps=[ws,now];
  const addB=function(s){(s||[]).forEach(function(p){if(p[0]>ws&&p[0]<now)bps.push(p[0]);});};
  // 8.3.0: while the heater was called but did not heat, and for as long after it (6 h at most) while the floor
  // catches up, the rooms say nothing about the water temperature
  const lost=(inp.outages||[]).map(function(p){return[p[0],p[1]+Math.min(p[1]-p[0],ROC_HG_RECOVER)];});
  const isLost=function(t){return lost.some(function(p){return t>=p[0]&&t<p[1];});};
  lost.forEach(function(p){addB([[p[0]],[p[1]]]);});
  addB(bl);addB(inp.outdoor);(inp.rooms||[]).forEach(function(r){addB(r.power);addB(r.ema);addB(r.safety);});
  bps.sort(function(a,b){return a-b;});
  let allowedMs=0,oN=0,oD=0;
  const R=(inp.rooms||[]).map(function(r){return Object.assign({},r,{on:0,den:0,gap:0,gapD:0,lowOn:0,lowMs:0});});
  for(let i=0;i<bps.length-1;i++){
    const a=bps[i],b=bps[i+1],dt=b-a;if(!(dt>0))continue;
    const ov=rocStAt(inp.outdoor||[],a);if(isFinite(ov)){oN+=ov*dt;oD+=dt;}
    if(isLost(a))continue;
    const ok=allowed(a);if(ok)allowedMs+=dt;
    R.forEach(function(r){
      // safety mode (a silent sensor) runs a fixed share, not what the room asks for: left out
      const p=rocStAt(r.power||[],a),sf=rocStAt(r.safety||[],a)==='on',e=rocStAt(r.ema||[],a);
      if(ok&&!sf&&isFinite(p)){
        const q=dt*Math.max(0,Math.min(100,p))/100;r.on+=q;r.den+=dt;
        if(isFinite(e)&&isFinite(r.target)&&r.target-e>=C.tol-1e-9){r.lowOn+=q;r.lowMs+=dt;} // 8.3.0: how hard it heats when it needs to
      }
      if(isFinite(e)&&isFinite(r.target)){r.gap+=dt*(r.target-e);r.gapD+=dt;}
    });
  }
  R.forEach(function(r){
    r.duty=r.den>3600000?r.on/r.den:NaN;
    r.lowDuty=r.lowMs>0?r.lowOn/r.lowMs:NaN;
    r.need=r.lowMs>=ROC_ST_LOW_H*3600000?r.lowDuty:r.duty;
    r.deficit=r.gapD>0?r.gap/r.gapD:(isFinite(r.target)&&isFinite(r.cur)?r.target-r.cur:NaN);
    r.holding=!isFinite(r.deficit)||r.deficit<=C.tol+1e-9;
  });
  return{rooms:R,allowedMs:allowedMs,out:oD?oN/oD:NaN,outages:(inp.outages||[]).filter(function(p){return p[1]>ws&&p[0]<now;})};
}
// The verdict (pure). inp: {now, cfg, rooms:[{entity,name,role,off,target,cur,power,ema}], blocked, outdoor, journal, flow}
function rocStCompute(inp){
  const C=inp.cfg,now=inp.now,day=86400000;
  const J=(inp.journal||[]).filter(function(j){return j&&(j.type==='heater'||j.type==='manifold')&&j.t<=now;});
  const latest=function(l){return l.reduce(function(m,j){return j.t>m.t?j:m;},{t:-Infinity});};
  const lastAny=latest(J),lastJ=latest(J.filter(function(j){return!j.baseline;})); // the setup's baseline is no change: it starts no wait
  const last=lastJ.t,settleEnd=isFinite(last)?last+C.settle*day:-Infinity,settling=now<settleEnd;
  const ws=settling?last:Math.max(isFinite(last)?last:-Infinity,now-C.settle*day);
  const W=rocStWindow(inp,ws,now),R=W.rooms,allowedMs=W.allowedMs;
  const ev=R.filter(function(r){return r.role==='evaluated'&&!r.off&&isFinite(r.duty);});
  const bott=ev.reduce(function(m,r){return!m||r.duty>m.duty?r:m;},null);
  // a room below its target that did NOT use all the allowed time: its thermostat still has
  // reserve (safety mode, learning, a low TPI) — warmer water would not help it
  const worst=function(l){return l.reduce(function(m,r){return!m||r.deficit>m.deficit?r:m;},null);};
  const short=worst(ev.filter(function(r){return!r.holding&&r.need<C.raise-1e-9;}));
  const thirsty=worst(ev.filter(function(r){return!r.holding&&r.need>=C.raise-1e-9;}));
  const tight=worst(ev.filter(function(r){return r.holding&&r.lowMs>=ROC_ST_LOW_H*3600000&&r.lowDuty>=C.raise-1e-9;}));
  let kind;
  if(settling)kind='settle';
  else if(!bott||allowedMs<12*3600000)kind='nodata';
  else if(thirsty)kind='raise';
  else if(short)kind='short';
  else if(bott.duty<C.lower&&!tight&&ev.every(function(r){return r.holding;}))kind='lower';
  else if(bott.duty>C.ideal||tight)kind='edge';
  else kind='hold';
  const outNow=(inp.outdoor&&inp.outdoor.length)?inp.outdoor[inp.outdoor.length-1][1]:NaN;
  return{kind:kind,rooms:R,bott:bott?bott.entity:'',short:short?short.entity:'',raise:thirsty?thirsty.entity:'',tight:tight?tight.entity:'',outages:W.outages,ws:ws,now:now,allowedH:allowedMs/3600000,out:{now:outNow,mean:W.out},
    last:isFinite(lastAny.t)?lastAny:null,change:isFinite(last)?lastJ:null,settleEnd:settleEnd,flow:inp.flow};
}
// The sentences of a verdict (pure) → {cls, title, text, action, extra}
function rocStText(lang,R,C){
  const T=function(k,v){return rocStT(lang,k,v);},b=R.rooms.find(function(r){return r.entity===R.bott;});
  const pct=function(x){return Math.round(x*100)+' %';},deg=function(x){return rocHcFmt(lang,x,1)+' °C';};
  const dstr=function(t){const d=new Date(t);return d.toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'})+' '+d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}));};
  const fv=R.flow&&isFinite(R.flow.v)?R.flow.v:NaN;
  const ft=function(s){return isFinite(fv)?T('from_to',{a:rocHcFmt(lang,fv,fv%1?1:0),b:rocHcFmt(lang,fv+s,(fv+s)%1?1:0)}):'';};
  const low=function(r){return r.lowMs>=ROC_ST_LOW_H*3600000;},hrs=function(r){return rocStPl(lang,'hour',Math.round(r.lowMs/3600000));};
  const o={cls:R.kind,title:T('v_'+R.kind),text:'',action:'',extra:''};
  if(R.kind==='settle'){o.text=T('x_settle',{when:dstr(R.change.t),until:dstr(R.settleEnd)});o.action=T('a_settle');}
  else if(R.kind==='short'){const s=R.rooms.find(function(r){return r.entity===R.short;});o.text=low(s)?T('x_short_low',{r:s.name,p:pct(s.lowDuty),d:deg(s.deficit)}):T('x_short',{r:s.name,p:pct(s.duty),d:deg(s.deficit)});o.action=T('a_hold');o.extra=T('short_x');}
  else if(R.kind==='nodata'){o.text=T('x_nodata',{h:rocStPl(lang,'hour',Math.round(R.allowedH))});}
  else if(R.kind==='raise'){const s=R.rooms.find(function(r){return r.entity===R.raise;})||b;o.text=low(s)&&s.duty<C.raise-1e-9?T('x_raise_low',{r:s.name,h:hrs(s),p:pct(s.lowDuty),d:deg(s.deficit)}):T('x_raise',{r:s.name,p:pct(s.duty),d:deg(s.deficit)});o.action=T('a_raise',{s:deg(C.stepR),ft:ft(C.stepR)});o.extra=T('others');}
  else if(R.kind==='lower'){o.text=T('x_lower',{r:b.name,p:pct(b.duty)});o.action=T('a_lower',{s:deg(C.stepL),ft:ft(-C.stepL)});}
  else if(R.kind==='edge'&&R.tight&&!(b.duty>C.ideal)){const s=R.rooms.find(function(r){return r.entity===R.tight;});o.text=T('x_edge_low',{r:s.name,h:hrs(s),p:pct(s.lowDuty)});o.action=T('a_hold');}
  else{o.text=T('x_'+R.kind,{r:b.name,p:pct(b.duty)});o.action=T('a_hold');}
  return o;
}
// local "YYYY-MM-DD HH:MM:SS" for calendar.create_event
function rocStLocal(t){const d=new Date(t),p=function(x){return(x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());}
function rocStEvent(type,data,summary,t,end){
  t=t||Date.now();
  return{summary:summary,description:ROC_ST_PFX+JSON.stringify(Object.assign({v:1,type:type},data||{})),start_date_time:rocStLocal(t),end_date_time:rocStLocal(end>t?end:t+60000)}; // an experiment spans its days
}
// the flow temperature now: a number from the helper / the smart heater's sensor
function rocStFlow(hass,C){
  const st=C.flow&&hass&&hass.states?hass.states[C.flow]:null;
  return{entity:C.flow,v:st?rocHcNum(st.state):NaN,writable:/^(input_number|number)\./.test(C.flow||'')&&!!st};
}
// The journal's events of a time range (one call) → parsed, oldest first
function rocStJournal(hass,J,from,to){
  if(!J||!hass||!hass.states||!hass.states[J]||typeof hass.callWS!=='function')return Promise.resolve([]);
  return hass.callWS({type:'call_service',domain:'calendar',service:'get_events',target:{entity_id:J},
    service_data:{start_date_time:rocStLocal(from),end_date_time:rocStLocal(to)},return_response:true}).then(function(r){
    const x=r&&r.response&&r.response[J];
    return(x&&Array.isArray(x.events)?x.events:[]).map(rocStParse).filter(Boolean).sort(function(a,b){return a.t-b.t;});
  });
}
// 8.0.0-beta.3: changes of the flow helper / a flowmeter made OUTSIDE the card (pure) — a value that
// differs from the one before it, with no journal entry of that value within 10 minutes.
// series: [{type:'heater'|'manifold', room, rows:[[t, v]]}]
function rocStExternal(series,journal){
  const out=[];
  (series||[]).forEach(function(s){
    for(let i=1;i<s.rows.length;i++){
      const v=s.rows[i][1],p=s.rows[i-1][1],t=s.rows[i][0];
      if(!isFinite(v)||!isFinite(p)||Math.abs(v-p)<1e-9)continue;
      const key=s.type==='heater'?'flow':'flow_lmin';
      const hit=(journal||[]).some(function(j){return j.type===s.type&&(s.type==='heater'||j.room===s.room)&&Math.abs(rocHcNum(j[key])-v)<1e-9&&Math.abs(j.t-t)<=600000;});
      if(!hit)out.push(s.type==='heater'?{type:'heater',flow:v,t:t,auto:true}:{type:'manifold',room:s.room,flow_lmin:v,t:t,auto:true});
    }
  });
  return out;
}
// the human line of a journal entry (its summary in HA's Calendar), in the writer's language
function rocStSummary(lang,C,e){
  const T=function(k,v){return rocStT(lang,k,v);},n=function(v){return rocHcFmt(lang,v,Math.abs(v%1)>1e-9?1:0);};
  const r=C&&e.room?C.rooms.find(function(x){return x.entity===e.room;}):null;
  const deg=function(v){return rocHcFmt(lang,rocHcNum(v),1)+' °C';},dl=function(d){return rocAnDayLbl(lang,d);};
  let s=e.type==='heater'?T('j_heater',{v:n(e.flow)}):(e.type==='manifold'?T('j_manifold',{r:r?r.name:String(e.room||''),v:rocHcFmt(lang,rocHcNum(e.flow_lmin),1)}):
    (e.type==='point'?rocAnT(lang,'j_point',{o:deg(e.out),f:n(rocHcNum(e.flow))}):(e.type==='exclude'?rocAnT(lang,'j_excl',{d:dl(e.day)}): // 8.0.0-beta.4
    (e.type==='experiment'?rocExSummary(lang,e): // 8.0.0-beta.5
    (e.type==='room'?(r?r.name:String(e.room||''))+': '+(e.on!=null?T(e.on?'j_room_on':'j_room_off'):rocHcFmt(lang,rocHcNum(e.from),1)+' → '+rocHcFmt(lang,rocHcNum(e.to),1)+' °C')+(e.by==='system'?T('j_room_sys'):''): // 8.0.0-beta.7
    (e.day?rocAnT(lang,'j_noted',{d:dl(e.day),x:String(e.text||'')}):T('j_note',{x:String(e.text||'')})))))));
  if(e.auto&&(e.type==='heater'||e.type==='manifold'))s+=T('j_auto');
  return s;
}
// Reads the history and the journal (two calls) and computes the verdict → {C, R, journal, auto}.
// write: admins write changes made outside the card into the journal (the next read finds them).
function rocStFetch(hass,cAll,write){
  const C=rocStCfg(hass,cAll);if(!C)return Promise.resolve(null);
  if(!hass||typeof hass.callWS!=='function')return Promise.reject(new Error('callWS'));
  const now=Date.now(),day=86400000,start=new Date(now-(C.settle+0.5)*day);
  const S=hass.states||{};
  const rooms=rocStRoomsNow(hass,C);
  const hist=rocStHist(hass,C,rooms,start.getTime(),now);
  return Promise.all([hist,rocStJournal(hass,C.journal,now-365*day,now+day),rocAnForecast(hass,C.forecast)]).then(function(res){
    const H=res[0]||{};
    const ser=[];
    if(C.flow)ser.push({type:'heater',rows:rocStRows(H[C.flow],true)});
    C.rooms.forEach(function(r){if(r.flowmeter)ser.push({type:'manifold',room:r.entity,rows:rocStRows(H[r.flowmeter],true)});});
    const ext=rocStExternal(ser,res[1]);
    if(ext.length&&write&&C.journal&&S[C.journal]&&hass.user&&hass.user.is_admin){
      const lang=rocHcLang(hass);
      ext.forEach(function(e){
        const d=e.type==='heater'?{flow:e.flow,auto:true}:{room:e.room,flow_lmin:e.flow_lmin,auto:true};
        Promise.resolve(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent(e.type,d,rocStSummary(lang,C,e),e.t)))).catch(function(){});
      });
    }
    const J=res[1].concat(ext).sort(function(a,b){return a.t-b.t;});
    const sr=rocStSeries(C,rooms,H,now);
    const R=rocStCompute({now:now,cfg:C,rooms:sr.rooms,blocked:sr.blocked,outdoor:sr.outdoor,outages:sr.outages,journal:J,flow:rocStFlow(hass,C)});
    // 8.0.0-beta.5: an experiment running is no clean setting — no curve point from it
    const exRun=rocExActive(rocExList(J),now,J);
    // 8.0.0-beta.4: a setting that held every room is a point of the heating curve (admins write it once)
    const pt=exRun?null:rocAnPointDue(R,C,J,R.flow&&R.flow.v);let pts=[];
    if(pt&&write&&C.journal&&S[C.journal]&&hass.user&&hass.user.is_admin){
      const d={out:pt.out,flow:pt.flow,auto:true};pts=[Object.assign({type:'point',t:now},d)];
      Promise.resolve(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent('point',d,rocStSummary(rocHcLang(hass),C,Object.assign({type:'point'},d)),now)))).catch(function(){});
    }
    const J2=J.concat(pts),curve=rocAnCurve(J2);
    if(write)rocExFinish(hass,C,J2,now); // 8.0.0-beta.5: an experiment whose time is up gets its result
    return{C:C,R:R,journal:J2,auto:ext,noJournal:!!C.journal&&!S[C.journal],curve:curve,fc:res[2],point:pts[0]||null,ex:exRun};
  });
}
// the strategy's rooms with their VTherm sensors, as they are now
function rocStRoomsNow(hass,C){
  const S=hass.states||{};
  return C.rooms.map(function(r){
    const st=S[r.entity],a=(st&&st.attributes)||{},ss=a.specific_states&&typeof a.specific_states==='object'?a.specific_states:{};
    return Object.assign({},r,{power:rocStSib(hass,r.entity,/^sensor\..*_power_percent$/),emaId:rocStSib(hass,r.entity,/^sensor\..*_ema_temperature$/),sfId:rocStSib(hass,r.entity,/^binary_sensor\..*_safety_state$/),
      target:rocHcNum(a.temperature),cur:rocHcNum(a.current_temperature),off:!!st&&st.state==='off'&&!/central/.test(String(ss.hvac_off_reason||ss.hvac_mode_reason||'')),ext:rocHcNum(ss.ext_current_temperature)});
  });
}
// the history the strategy reads, over [from, to] (one call)
function rocStHist(hass,C,rooms,from,to){
  const ids=[];const add=function(e){if(e&&ids.indexOf(e)<0)ids.push(e);};
  rooms.forEach(function(r){add(r.power);add(r.emaId);add(r.sfId);add(r.flowmeter);});
  if(C.blocked)add(C.blocked.entity);add(C.outdoor);add(C.flow);add(C.boiler);add(C.relay);
  // 8.3.0: the heater's phases as five-minute statistics (their raw history is many times bigger)
  const ph=C.boiler&&C.phases.length?Promise.resolve(hass.callWS({type:'recorder/statistics_during_period',start_time:new Date(from).toISOString(),end_time:new Date(to).toISOString(),statistic_ids:C.phases,period:'5minute',types:['max']})).catch(function(){return{};}):Promise.resolve({});
  const hi=ids.length?hass.callWS({type:'history/history_during_period',start_time:new Date(from).toISOString(),end_time:new Date(to).toISOString(),entity_ids:ids,minimal_response:true,no_attributes:true,significant_changes_only:false}):Promise.resolve({});
  return Promise.all([hi,ph]).then(function(r){return Object.assign({},r[0]||{},{'#idle':rocHgIdleSpans(r[1],C.phases)});});
}
// the history → the series rocStCompute / rocStWindow take
function rocStSeries(C,rooms,H,now){
  const rs=rooms.map(function(r){return Object.assign({},r,{power:rocStRows(H[r.power],true),ema:rocStRows(H[r.emaId],true),safety:rocStRows(H[r.sfId],false)});});
  let out=C.outdoor?rocStRows(H[C.outdoor],true):[];
  if(!out.length){const e=rooms.find(function(r){return isFinite(r.ext);});if(e)out=[[now-1,e.ext]];} // VTherm's own outdoor value, now only
  const bo=C.boiler?rocStRows(H[C.boiler],false):[],re=C.relay?rocStRows(H[C.relay],false):[];
  const t0=bo.length?bo[0][0]:now;
  return{rooms:rs,blocked:C.blocked?rocStRows(H[C.blocked.entity],false):[],outdoor:out,outages:rocHgOutages(bo,re,H['#idle'],t0,now)};
}
// the verdict in a few words, for the house panel's button
function rocStShort(lang,R,C){
  const d=function(v){return rocHcFmt(lang,v,Math.abs(v%1)>1e-9?1:0)+' °C';};
  if(R.kind==='raise')return rocStT(lang,'s_raise',{s:d(C.stepR)});
  if(R.kind==='lower')return rocStT(lang,'s_lower',{s:d(C.stepL)});
  return R.kind==='nodata'?'':rocStT(lang,'s_'+R.kind);
}
function rocStLoad(card){
  const A=card._ad;if(!A)return;
  const hass=card._hass;
  if(!rocStCfg(hass,card._config)){A.st={none:true};rocAdUpdate(card);return;}
  const now=Date.now();A.st={loading:true,at:now};rocAdUpdate(card);
  rocStAutoCheck(card); // 8.0.0-beta.7
  rocStFetch(hass,card._config,true).then(function(r){
    if(card._ad!==A)return;
    if(!r){A.st={none:true};}
    else{A.st={data:r.R,journal:r.journal,at:now,noJournal:r.noJournal,curve:r.curve,fc:r.fc,C:r.C};card._stSum={at:now,kind:r.R.kind,short:rocStShort(A.lang,r.R,r.C)};}
    A.sig='';rocAdUpdate(card);
  }).catch(function(e){if(card._ad!==A)return;A.st={err:String((e&&(e.message||e.code))||e),at:now};A.sig='';rocAdUpdate(card);});
}
// the house panel's Strategy button shows the verdict (admins; read at most every 30 min)
function rocStBadge(card){
  const hass=card&&card._hass;
  if(!hass||!rocAdAllowed(hass,card._config)||!rocStCfg(hass,card._config))return;
  if((card._stSum&&Date.now()-card._stSum.at<1800000)||card._stBusy)return;
  card._stBusy=true;
  rocStFetch(hass,card._config,true).then(function(r){
    card._stBusy=false;
    if(r)card._stSum={at:Date.now(),kind:r.R.kind,short:rocStShort(rocHcLang(card._hass),r.R,r.C)};
    if(card._hp)rocHpUpdate(card);
  },function(){card._stBusy=false;});
}
// An entry from the sheet: the helper's new value (heater, a loop's flowmeter) + one journal event,
// then a fresh verdict. type: heater {flow} · manifold {room, flow_lmin} · note {text}
function rocStWrite(card,type,d){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C)return;
  const lang=A.lang,calls=[];
  const setNum=function(ent,v){const dom=String(ent||'').split('.')[0];if(/^(input_number|number)$/.test(dom)&&hass.states[ent])calls.push(hass.callService(dom,'set_value',{entity_id:ent,value:v}));};
  if(type==='heater'){if(!isFinite(d.flow))return;setNum(C.flow,d.flow);}
  else if(type==='manifold'){if(!d.room||!isFinite(d.flow_lmin))return;const r=C.rooms.find(function(x){return x.entity===d.room;});if(r&&r.flowmeter)setNum(r.flowmeter,d.flow_lmin);}
  else if(type==='note'){if(!String(d.text||'').trim())return;d={text:String(d.text).trim()};}
  else return;
  if(C.journal&&hass.states[C.journal])calls.push(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent(type,d,rocStSummary(lang,C,Object.assign({type:type},d))))));
  A.stEdit=false;A.stVal=null;A.stNote=null;card._stSum=null;A.st={loading:true,at:Date.now()};rocAdUpdate(card);
  Promise.all(calls).then(function(){setTimeout(function(){if(card._ad===A)rocStLoad(card);},800);},function(e){if(card._ad!==A)return;A.st={err:String((e&&e.message)||e),at:Date.now()};A.sig='';rocAdUpdate(card);});
}
function rocStSave(card,v){rocStWrite(card,'heater',{flow:v});}
// ---- 8.0.0-beta.7: room changes into the journal, by a Home Assistant automation ----------------------------
// The card makes one automation (id ROC_ST_AUTO_ID, by the config API — admins) that writes a `room` entry
// {room, from, to} or {room, on} with by: user | system for every change of the rooms' requested_state:
// VTherm's requested target / mode, which a central-mode pause, the window and the safety mode leave alone.
// Left out: a restart (is_ready false, attributes missing) and the time-limited target (preset boost — the
// card's "for 2 h / until the evening"). The card rewrites the automation when its rooms or journal change
// (the signature `roc:<hash>` at the end of its description).
const ROC_ST_AUTO_ID='roc_heating_journal_rooms';
const ROC_ST_AUTO_E="{%- set f = trigger.from_state -%}{%- set t = trigger.to_state -%}"
  +"{%- set fr = (f.attributes.requested_state if f is not none else none) or {} -%}{%- set rq = t.attributes.requested_state or {} -%}"
  +"{%- set ok = f is not none and f.attributes.get('is_ready') == true and t.attributes.get('is_ready') == true and fr.get('preset') != 'boost' and rq.get('preset') != 'boost' and fr.get('hvac_mode') and rq.get('hvac_mode') -%}"
  +"{%- set by = 'user' if t.context.user_id else 'system' -%}"
  +"{%- if not ok -%}{{ none }}"
  +"{%- elif (fr.get('hvac_mode') == 'off') != (rq.get('hvac_mode') == 'off') -%}{{ {'type':'room','room':trigger.entity_id,'on':rq.get('hvac_mode') != 'off','by':by} }}"
  +"{%- elif rq.get('target_temperature') is number and fr.get('target_temperature') is number and (rq.get('target_temperature') - fr.get('target_temperature'))|abs > 0.01 -%}"
  +"{{ {'type':'room','room':trigger.entity_id,'from':fr.get('target_temperature'),'to':rq.get('target_temperature'),'by':by} }}"
  +"{%- else -%}{{ none }}{%- endif -%}";
const ROC_ST_AUTO_S="{%- set n = names.get(e.room, e.room) -%}{%- set d = '%.1f' -%}"
  +"{{ n }}: {% if e.on is defined %}{{ l_on if e.on else l_off }}{% else %}{{ (d|format(e['from'])).replace('.', dec) }} → {{ (d|format(e['to'])).replace('.', dec) }} °C{% endif %}{{ l_sys if e.by == 'system' else '' }}";
function rocStHash(x){let h=5381;const s=JSON.stringify(x);for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36);}
// the automation's config (pure)
function rocStAutoCfg(C,lang){
  const T=function(k){return rocStT(lang,k);},names={};C.rooms.forEach(function(r){names[r.entity]=r.name;});
  const dec=rocHcFmt(lang,1.5,1).indexOf(',')>=0?',':'.';
  const ids=C.rooms.map(function(r){return r.entity;}),sig=rocStHash({v:1,j:C.journal,ids:ids,names:names,lang:lang});
  return{id:ROC_ST_AUTO_ID,alias:T('au_alias'),description:T('au_desc')+' roc:'+sig,mode:'queued',max:25,
    variables:{names:names,l_on:T('j_room_on'),l_off:T('j_room_off'),l_sys:T('j_room_sys'),dec:dec},
    triggers:[{trigger:'state',entity_id:ids,attribute:'requested_state'}],conditions:[],
    actions:[{variables:{e:ROC_ST_AUTO_E}},{condition:'template',value_template:'{{ e is mapping }}'},
      {action:'calendar.create_event',target:{entity_id:C.journal},data:{summary:ROC_ST_AUTO_S,description:ROC_ST_PFX+"{{ dict(e, v=1) | to_json }}",
        start_date_time:"{{ now().strftime('%Y-%m-%d %H:%M:%S') }}",end_date_time:"{{ (now() + timedelta(minutes=1)).strftime('%Y-%m-%d %H:%M:%S') }}"}}]};
}
// the automation's entity, by its id (state attributes carry it)
function rocStAutoEnt(hass){
  const S=(hass&&hass.states)||{};
  return Object.keys(S).find(function(id){return id.indexOf('automation.')===0&&S[id].attributes&&S[id].attributes.id===ROC_ST_AUTO_ID;})||'';
}
// none / ok / stale / off — reads the stored config (admins) to compare its signature
function rocStAutoCheck(card){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C||!C.journal)return;
  const ent=rocStAutoEnt(hass);
  if(!ent){A.stAuto={state:'none'};return;}
  if(typeof hass.callApi!=='function'){A.stAuto={state:hass.states[ent].state==='off'?'off':'ok'};return;}
  const want=rocStAutoCfg(C,A.lang).description;
  Promise.resolve(hass.callApi('GET','config/automation/config/'+ROC_ST_AUTO_ID)).then(function(cfg){
    if(card._ad!==A)return;
    const sig=function(d){const m=/roc:(\w+)\s*$/.exec(String(d||''));return m?m[1]:'';};
    A.stAuto={state:sig(cfg&&cfg.description)!==sig(want)?'stale':(card._hass.states[ent]&&card._hass.states[ent].state==='off'?'off':'ok')};A.sig='';rocAdUpdate(card);
  },function(){if(card._ad!==A)return;A.stAuto={state:'ok'};A.sig='';rocAdUpdate(card);});
}
// set up / update (admins): HA saves it and reloads the automations
function rocStAutoSave(card){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C||!C.journal||typeof hass.callApi!=='function')return;
  A.stAuto={state:'busy'};A.sig='';rocAdUpdate(card);
  Promise.resolve(hass.callApi('POST','config/automation/config/'+ROC_ST_AUTO_ID,rocStAutoCfg(C,A.lang))).then(function(){
    if(card._ad!==A)return;A.stAuto={state:'ok'};A.sig='';rocAdUpdate(card);
  },function(e){if(card._ad!==A)return;A.stAuto={state:'err',e:String((e&&(e.body&&e.body.message||e.message))||e)};A.sig='';rocAdUpdate(card);});
}
function rocStAutoHtml(card,C){
  const A=card._ad,lang=A.lang,T=function(k,v){return rocHcEsc(rocStT(lang,k,v));},a=A.stAuto||{state:'none'};
  if(!C.journal||!card._hass.states[C.journal])return'';
  const msg=a.state==='busy'?T('au_busy'):(a.state==='err'?T('au_err',{e:a.e||''}):T('au_'+a.state));
  const btn=a.state==='none'||a.state==='err'?T('au_make'):(a.state==='stale'?T('au_upd'):'');
  return'<div class="hm-card st-au"><h4>'+T('au_h')+'</h4><p class="'+(a.state==='ok'?'ok':(a.state==='busy'?'':'warn'))+'">'+msg+'</p>'
    +(btn?'<button class="st-chg" data-hm="st-auto">'+btn+'</button>':'')+'<div class="st-sub">'+T('au_x')+'</div></div>';
}
// the open form of the sheet → rocStWrite
function rocStSubmit(card){
  const A=card._ad;if(!A||!A.stEdit)return;
  const q=function(s){return A.el.querySelector(s);},num=function(el){return el?parseFloat(String(el.value).replace(',','.')):NaN;};
  if(A.stEdit==='heater')rocStWrite(card,'heater',{flow:num(q('[data-st-in]'))});
  else if(A.stEdit==='manifold'){const sel=q('[data-st-room]');rocStWrite(card,'manifold',{room:sel?sel.value:'',flow_lmin:num(q('[data-st-in]'))});}
  else if(A.stEdit==='note'){const i=q('[data-st-note]');rocStWrite(card,'note',{text:i?i.value:''});}
}
// the flow box's buttons, or the open form: heater (°C) · manifold (a loop's flowmeter, l/min) · note
function rocStForm(card,C,fl){
  const A=card._ad,lang=A.lang,T=function(k,v){return rocHcEsc(rocStT(lang,k,v));},E=A.stEdit;
  const sv='<button data-hm="st-save">'+T('save')+'</button><button data-hm="st-cancel">'+T('cancel')+'</button>';
  if(E==='heater')return'<div class="st-ed"><input type="number" step="0.5" min="10" max="90" inputmode="decimal" data-st-in value="'+rocHcEsc(A.stVal!=null?A.stVal:(isFinite(fl.v)?fl.v:''))+'" aria-label="'+T('c_flow')+'">'+sv+'</div>';
  if(E==='manifold'){
    const rs=C.rooms.filter(function(r){return r.role!=='excluded';}),S=(card._hass&&card._hass.states)||{};
    const cur=A.stRoom||(rs[0]&&rs[0].entity)||'',cr=rs.find(function(r){return r.entity===cur;}),cv=cr&&cr.flowmeter&&S[cr.flowmeter]?rocHcNum(S[cr.flowmeter].state):NaN;
    return'<div class="st-ed"><select data-st-room aria-label="'+T('loop')+'">'+rs.map(function(r){const v=r.flowmeter&&S[r.flowmeter]?rocHcNum(S[r.flowmeter].state):NaN;
        return'<option value="'+rocHcEsc(r.entity)+'"'+(r.entity===cur?' selected':'')+'>'+rocHcEsc(r.name)+(isFinite(v)?' · '+rocHcEsc(rocHcFmt(lang,v,1))+' l/min':'')+'</option>';}).join('')+'</select>'
      +'<input type="number" step="0.1" min="0" max="20" inputmode="decimal" data-st-in value="'+rocHcEsc(A.stVal!=null?A.stVal:(isFinite(cv)?cv:''))+'" aria-label="'+T('lmin')+'"><small>l/min</small>'+sv+'</div>';
  }
  if(E==='note')return'<div class="st-ed"><input type="text" data-st-note maxlength="200" value="'+rocHcEsc(A.stNote||'')+'" placeholder="'+T('note_ph')+'" aria-label="'+T('note')+'">'+sv+'</div>';
  return(fl.writable?'<button class="st-chg" data-hm="st-edit" data-v="heater">'+T('changed')+'</button>':(fl.entity?'<small>'+T('flow_from',{e:rocHcEsc(fl.entity)})+'</small>':''))
    +'<button class="st-chg" data-hm="st-edit" data-v="manifold">'+T('manifold')+'</button><button class="st-chg" data-hm="st-edit" data-v="note">'+T('note')+'</button>';
}
function rocStHtml(card){
  const A=card._ad,lang=A.lang,hass=card._hass,T=function(k,v){return rocHcEsc(rocStT(lang,k,v));};
  const C=rocStCfg(hass,card._config);
  if(!C)return'<div class="hm-msg">'+T('setup')+'</div>';
  const st=A.st||{};
  if(st.err)return'<div class="hm-msg">'+T('err',{e:st.err})+'</div><button class="hl-back" data-hm="st-reload">'+T('reload')+'</button>';
  if(!st.data)return'<div class="hm-msg">'+T('loading')+'</div>';
  const R=st.data,x=rocStText(lang,R,C),fl=rocStFlow(hass,C);
  const pct=function(d){return isFinite(d)?Math.round(d*100)+' %':'—';};
  let h='<div class="st-v '+x.cls+'"><div class="st-vt"><b>'+rocHcEsc(x.title)+'</b><p>'+rocHcEsc(x.text)+'</p>'+(x.action?'<p class="st-a">'+rocHcEsc(x.action)+'</p>':'')+(x.extra?'<p class="st-x">'+rocHcEsc(x.extra)+'</p>':'')+'</div>'
    +'<div class="st-fl"><span>'+T('c_flow')+'</span><b>'+(isFinite(fl.v)?rocHcEsc(rocHcFmt(lang,fl.v,fl.v%1?1:0))+' °C':T('flow_unknown'))+'</b>'
    +rocStForm(card,C,fl)+'</div></div>';
  if(st.noJournal)h+='<div class="hm-msg">'+T('no_journal',{e:C.journal})+'</div>';
  const exb=rocExBanner(lang,st.journal,R.now);if(exb)h+='<div class="hm-msg ex-b">'+rocHcEsc(exb)+'</div>'; // 8.0.0-beta.5
  if(R.outages&&R.outages.length)h+='<div class="hm-msg st-lost">'+rocHcEsc(rocHgT(lang,'s_out',{l:rocHgSpanText(lang,R.outages)}))+'</div>'; // 8.3.0
  // 8.0.0-beta.4: the frost outlook (74-heat-analysis.js)
  if(C.forecast){const o=st.curve?rocAnOutlook(lang,st.fc,C,R,st.curve,R.now):null;
    h+='<div class="hm-card st-out'+(o?' '+o.cls:'')+'"><h4>'+rocHcEsc(rocAnT(lang,'out_h'))+'</h4><p>'+rocHcEsc(o?o.text:rocAnT(lang,'o_none'))+'</p>'+(o&&o.act?'<p><b>'+rocHcEsc(o.act)+'</b></p>':'')+'</div>';}
  const wl=R.kind==='settle'?T('w_since',{d:new Date(R.ws).toLocaleDateString(lang,{day:'numeric',month:'numeric'})}):T('w_last',{n:rocHcEsc(rocStPl(lang,'day',Math.round((R.now-R.ws)/86400000*2)/2))});
  h+='<div class="hm-cards"><div class="hm-card st-rooms"><h4>'+T('c_rooms')+'</h4><div class="st-sub">'+T('c_rooms_x',{w:wl})+'</div>'
    +R.rooms.map(function(r){
      const isB=r.entity===R.bott,ev=r.role==='evaluated'&&!r.off;
      const cls=!ev?'mute':(r.duty>=C.raise-1e-9&&!r.holding?'alert':(r.duty<C.lower?'low':(r.duty>C.ideal?'warn':'ok')));
      const tag=r.off?T('off'):(r.role!=='evaluated'?T('role_'+r.role):(isB?T('bott'):''));
      const w=isFinite(r.duty)?Math.round(Math.max(0,Math.min(1,r.duty))*100):0;
      return'<div class="st-r"><div class="st-rh"><span>'+rocHcEsc(r.name)+(tag?' <em>'+tag+'</em>':'')+'</span><b class="'+cls+'">'+pct(r.duty)+'</b></div>'
        +'<div class="st-bar"><i class="'+cls+'" style="width:'+w+'%"></i><u style="left:'+C.lowerP+'%"></u><u style="left:'+C.idealP+'%"></u></div>'
        +'<div class="st-sub">'+T('temp_v',{c:rocHcFmt(lang,r.cur,1),t:rocHcFmt(lang,r.target,1)})+'</div></div>';
    }).join('')+'<div class="st-sub st-lg">'+T('legend',{l:C.lowerP,i:C.idealP,r:C.raiseP})+'</div></div>';
  h+='<div class="hm-card"><h4>'+T('c_out')+'</h4><div class="hm-row"><span>'+T('now')+'</span><b>'+(isFinite(R.out.now)?rocHcEsc(rocHcFmt(lang,R.out.now,1))+' °C':'—')+'</b></div>'
    +'<div class="hm-row"><span>'+T('mean')+' · '+wl+'</span><b>'+(isFinite(R.out.mean)?rocHcEsc(rocHcFmt(lang,R.out.mean,1))+' °C':'—')+'</b></div></div>';
  const L=R.last;
  h+='<div class="hm-card"><h4>'+T('c_last')+'</h4>'+(L?'<div class="hm-row"><span>'+rocHcEsc(new Date(L.t).toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'}))+'</span><b>'+rocHcEsc(rocStSummary(lang,C,L))+'</b></div>'
      +(R.kind==='settle'?'<div class="hm-row"><span></span><b class="warn">'+T('settle_n',{d:Math.min(Math.ceil(C.settle),Math.floor((R.now-L.t)/86400000)+1),n:Math.ceil(C.settle)})+'</b></div>':''):'<div class="hm-row"><span>'+T('none_yet')+'</span></div>')+'</div>'+rocStAutoHtml(card,C)+'</div>';
  return h;
}
const ROC_ST_CSS='.st-v{display:flex;gap:16px;flex-wrap:wrap;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:14px 16px;background:rgba(255,255,255,.03)}'
  +'.st-v.raise{border-color:rgba(255,179,92,.5);background:rgba(255,179,92,.07)}.st-v.short{border-color:rgba(255,179,92,.3)}.st-v.lower{border-color:rgba(127,212,139,.5);background:rgba(127,212,139,.07)}.st-v.edge{border-color:rgba(255,179,92,.3)}.st-v.settle{border-color:rgba(106,168,255,.4);background:rgba(106,168,255,.06)}'
  +'.st-vt{flex:1 1 300px;min-width:0}.st-vt b{display:block;font-size:20px;font-weight:700;margin-bottom:4px}.st-vt p{margin:4px 0;font-size:14px;line-height:1.5;color:var(--secondary-text-color,#c3c9d1)}.st-vt p.st-a{color:inherit;font-weight:600}.st-v.raise .st-a{color:#ffb35c}.st-v.lower .st-a{color:#8fd9a6}'
  +'.st-fl{flex:0 0 190px;display:flex;flex-direction:column;gap:6px;border-left:1px solid rgba(255,255,255,.1);padding-left:16px}.st-fl span{font-size:11px;color:var(--secondary-text-color,#9aa3ad);text-transform:uppercase;letter-spacing:.04em}.st-fl b{font-size:28px;font-weight:700;font-variant-numeric:tabular-nums}.st-fl small{font-size:12px;color:var(--secondary-text-color,#9aa3ad);word-break:break-all}'
  +'.st-chg,.st-ed button{min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:13px;padding:0 12px;cursor:pointer}'
  +'.st-au .st-chg{width:auto;margin:4px 0 6px}.st-au p.ok{color:#8fd9a6}.st-au p.warn{color:#ffb877}' // 8.0.0-beta.7
  +'.st-fl .st-chg{width:100%}.st-ed small{align-self:center;font-size:12px}.st-ed select{width:100%;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:14px;padding:0 8px}.st-ed input[type=text]{width:100%}'
  +'.st-ed{display:flex;gap:6px;flex-wrap:wrap}.st-ed input{width:80px;min-height:40px;box-sizing:border-box;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:16px;padding:0 8px}.st-ed button[data-hm="st-save"]{background:#6aa8ff;border-color:#6aa8ff;color:#0b1220;font-weight:600}'
  +'.st-rooms{grid-column:1/-1}.st-sub{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}.st-r{padding:8px 0;border-top:1px solid rgba(255,255,255,.06)}.st-rh{display:flex;justify-content:space-between;gap:10px;font-size:14px}.st-rh em{font-style:normal;font-size:11px;color:var(--secondary-text-color,#9aa3ad);border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:0 6px;margin-left:4px}'
  +'.st-rh b{font-variant-numeric:tabular-nums}.st-rh b.alert{color:#ff7a6c}.st-rh b.warn{color:#ffb877}.st-rh b.ok{color:#8fd9a6}.st-rh b.low{color:#6aa8ff}.st-rh b.mute{color:var(--secondary-text-color,#9aa3ad)}'
  +'.st-bar{position:relative;height:8px;border-radius:4px;background:rgba(255,255,255,.08);margin:6px 0 4px}.st-bar i{display:block;height:8px;border-radius:4px;background:#8fd9a6}.st-bar i.alert{background:#ff7a6c}.st-bar i.warn{background:#ffb877}.st-bar i.low{background:#6aa8ff}.st-bar i.mute{background:rgba(255,255,255,.25)}'
  +'.st-bar u{position:absolute;top:-2px;width:2px;height:12px;background:rgba(0,0,0,.55)}.st-lg{padding-top:8px;border-top:1px solid rgba(255,255,255,.06)}';
// ---- Heating analysis (8.0.0-beta.4, HEATING_STRATEGY_PLAN.md S3) -------------------------------
// The flat's ENERGY SIGNATURE: the heater's daily energy (heating.strategy.energy, kWh; long-term
// statistics — they never purge) against the day's mean outdoor temperature. A line through the
// ordinary days; every day's deviation from it; the days more than 15 % off are asked "what changed
// that day?" — a note or "leave it out" (journal entries `note` / `exclude` with `day`). A slope near
// zero, or a balance point above 25 °C, means a large part of the energy does not follow the weather
// (heat into a cellar, days the heating could not keep up); the card names its size (8.3.0 — it used
// to claim "at its ceiling" from the slope alone, which a ground-floor flat always looks like).
// YOUR HEATING CURVE: a `point` (the window's mean outdoor temperature → the flow temperature) is
// written when a setting held every evaluated room with the bottleneck at lower_below–ideal_to %;
// one per setting and per 2 °C of outdoor temperature; points from before a manifold change are
// marked old. From 3 points spanning 4 °C the card estimates the flow for any outdoor temperature.
// The FROST OUTLOOK compares the forecast's lows (heating.strategy.forecast, a weather entity) with
// the temperature the setting was confirmed at.
// the last 30 days: long enough for a line, short enough to be one way of heating
const ROC_AN_DAYS=30;
const ROC_AN_STR={
  en:{t_an:'Analysis',loading:'Reading the statistics…',err:'The statistics could not be read: {e}',
    need:'The energy signature needs the heater\'s energy sensor (kWh) and the outdoor temperature — in the Studio: Heating › Strategy.',
    sig:'The flat\'s energy signature',sig_x:'The heater\'s energy per day against the day\'s mean outdoor temperature · the last {n}',sig_off:'Days with the heating off (grey) are not counted: {n}.',
    sig_k:'Each degree colder costs about {k} kWh a day; the heating would stop at about {t} °C outside.',
    sig_few:'Only {n} so far — a reliable signature needs {m}. Until then the line can still move.',
    base:'Each degree colder costs about {k} kWh a day. About {c} kWh a day does not depend on the frost: heat that leaves another way than outside (into a cellar, the ground, a neighbour), or cold days on which the heating could not keep up.',
    base0:'The consumption barely depends on the frost: about {c} kWh a day whatever the weather.',
    run_x:'{d}: {n}, on average {p} against the line. That is another period (a setting changed, the heating was limited) rather than odd days.',run_q:'What was different then?',
    odd:'Days that stand out',odd_none:'No day stands out from the line.',
    odd_x:'{d}: {e} at {o} — {p} against the line.',what:'What changed that day?',add_note:'Add a note',leave:'Leave it out',left:'left out',
    expected:'expected {e}',save:'Save',cancel:'Cancel',note_ph:'What happened? (guests, an open window, a test…)',
    curve:'Your heating curve',curve_n:'{n} of 3 points so far.',curve_x:'A point is saved when a setting held every room for the waiting days with the bottleneck at {l}–{i} % — the mean outdoor temperature and the flow temperature.',
    curve_ok:'At {o} outside about {f} °C; at {o2} about {f2} °C.',curve_span:'The points span only {s} — they need at least 4 °C between the coldest and the warmest.',
    pt:'{o} → {f} °C',old:'before a manifold change',
    out_h:'Outlook',o_cold:'{d}: down to {t} — {x} colder than the temperature the setting proved itself at.',o_set:'Set the heater to about {f} °C the evening before.',
    o_raise:'The bottleneck has no reserve already — raise the heater before then.',o_watch:'Keep an eye on the bottleneck; the verdict will say if it runs out.',
    o_calm:'No frost ahead: the coldest of the next days is {t}.',o_back:'The cold is over: your curve says about {f} °C is enough now (the heater is at {c} °C).',o_none:'No forecast — pick a weather entity in the Studio: Heating › Strategy.',
    j_point:'Curve point · {o} → {f} °C',j_excl:'Left out of the signature · {d}',j_noted:'Note · {d}: {x}',
    use:'Consumption',use_x:'The heater\'s energy (its meter) · the last {n}',u_y:'Yesterday',u_7:'Last 7 days',u_30:'Last 30 days',u_dd:'Per degree-day (7 days)',
    u_a:'kWh a day',u_b:'kWh per degree-day: the day\'s energy ÷ ({b} °C − the day\'s mean outdoor temperature)',u_day:'day',u_ma:'7-day mean',u_out:'outside (°C, right scale)',u_mk:'journal entry',
    u_sat:'{r} uses all the time it may heat now, so frosty days come out lower per degree-day: compare days of a similar outdoor temperature.',
    u_tip:'{d} · {e} · outside {o}',u_tip2:'{d} · {i} kWh/°C·day · 7-day mean {m} · outside {o}'},
  cs:{t_an:'Analýza',loading:'Načítám statistiky…',err:'Statistiky se nepodařilo načíst: {e}',
    need:'Energetický podpis potřebuje senzor energie kotle (kWh) a venkovní teplotu — ve Studiu: Topení › Strategie.',
    sig:'Energetický podpis bytu',sig_x:'Energie kotle za den proti průměrné venkovní teplotě dne · posledních {n}',sig_off:'Dny s vypnutým topením (šedě) se nepočítají: {n}.',
    sig_k:'Každý stupeň mrazu navíc stojí asi {k} kWh denně; topení by se zastavilo zhruba při {t} °C venku.',
    sig_few:'Zatím jen {n} — spolehlivý podpis potřebuje {m}. Do té doby se čára ještě může posunout.',
    base:'Každý stupeň mrazu navíc stojí asi {k} kWh denně. Zhruba {c} kWh denně na mrazu nezávisí: teplo, které uniká jinam než ven (do sklepa, do země, k sousedům), nebo mrazivé dny, kdy topení nestačilo.',
    base0:'Spotřeba na mrazu skoro nezávisí: asi {c} kWh denně za každého počasí.',
    run_x:'{d}: {n}, v průměru {p} proti čáře. To je spíš jiné období (změněné nastavení, omezené topení) než divné dny.',run_q:'Co tehdy bylo jinak?',
    odd:'Dny, které vybočují',odd_none:'Žádný den z čáry nevybočuje.',
    odd_x:'{d}: {e} při {o} — {p} proti čáře.',what:'Co se ten den změnilo?',add_note:'Přidat poznámku',leave:'Vynechat',left:'vynecháno',
    expected:'čekalo se {e}',save:'Uložit',cancel:'Zrušit',note_ph:'Co se stalo? (návštěva, otevřené okno, pokus…)',
    curve:'Tvoje topná křivka',curve_n:'Zatím {n} ze 3 bodů.',curve_x:'Bod se uloží, když nastavení po dobu čekání udrželo všechny místnosti a úzké hrdlo topilo {l}–{i} % — průměrná venkovní teplota a výstupní teplota.',
    curve_ok:'Při {o} venku asi {f} °C; při {o2} asi {f2} °C.',curve_span:'Body pokrývají jen {s} — mezi nejchladnějším a nejteplejším je potřeba aspoň 4 °C.',
    pt:'{o} → {f} °C',old:'před změnou rozdělovače',
    out_h:'Výhled',o_cold:'{d}: až {t} — o {x} chladněji než teplota, při které se nastavení osvědčilo.',o_set:'Večer předtím nastav kotel asi na {f} °C.',
    o_raise:'Úzké hrdlo už teď nemá rezervu — kotel zvyš ještě předtím.',o_watch:'Sleduj úzké hrdlo; verdikt řekne, kdyby nestačilo.',
    o_calm:'Mráz nehrozí: nejchladnější z příštích dnů bude {t}.',o_back:'Zima polevila: podle tvé křivky teď stačí asi {f} °C (kotel je na {c} °C).',o_none:'Chybí předpověď — vyber entitu počasí ve Studiu: Topení › Strategie.',
    j_point:'Bod křivky · {o} → {f} °C',j_excl:'Vynecháno z podpisu · {d}',j_noted:'Poznámka · {d}: {x}',
    use:'Spotřeba',use_x:'Energie kotle (jeho elektroměr) · posledních {n}',u_y:'Včera',u_7:'Posledních 7 dní',u_30:'Posledních 30 dní',u_dd:'Na denostupeň (7 dní)',
    u_a:'kWh za den',u_b:'kWh na denostupeň: energie dne ÷ ({b} °C − průměrná venkovní teplota dne)',u_day:'den',u_ma:'průměr 7 dní',u_out:'venku (°C, pravá osa)',u_mk:'záznam v deníku',
    u_sat:'{r} teď topí celý povolený čas, proto mrazivé dny vycházejí na denostupeň níž: srovnávej dny s podobnou venkovní teplotou.',
    u_tip:'{d} · {e} · venku {o}',u_tip2:'{d} · {i} kWh/°C·den · průměr 7 dní {m} · venku {o}'}
};
function rocAnT(lang,k,v){const t=ROC_AN_STR[lang]||ROC_AN_STR.en;let s=t[k]!=null?t[k]:(ROC_AN_STR.en[k]!=null?ROC_AN_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
function rocAnDay(t){const d=new Date(t),p=function(x){return(x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function rocAnDayLbl(lang,day){const m=/^(\d+)-(\d+)-(\d+)$/.exec(String(day||''));if(!m)return String(day||'');return new Date(+m[1],+m[2]-1,+m[3]).toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'});}
function rocAnMs(v){return typeof v==='number'?(v<1e12?v*1000:v):Date.parse(v);}
// least squares y = k·x + b over [{x, y}] (pure); null when it cannot be fitted
function rocAnFit(pts){
  const n=pts.length;if(n<2)return null;
  let sx=0,sy=0,sxx=0,sxy=0;pts.forEach(function(p){sx+=p.x;sy+=p.y;sxx+=p.x*p.x;sxy+=p.x*p.y;});
  const den=n*sxx-sx*sx;if(Math.abs(den)<1e-9)return null;
  const k=(n*sxy-sx*sy)/den;return{k:k,b:(sy-k*sx)/n};
}
function rocAnMed(a){a=a.slice().sort(function(x,y){return x-y;});const n=a.length;return!n?NaN:(n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2);}
// Theil–Sen: the median of the slopes between every two days — one odd day cannot tilt it (pure)
function rocAnRobust(pts){
  const sl=[];
  for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){const dx=pts[b].x-pts[a].x;if(Math.abs(dx)>=0.5)sl.push((pts[b].y-pts[a].y)/dx);}
  if(sl.length<3)return rocAnFit(pts);
  const k=rocAnMed(sl);return{k:k,b:rocAnMed(pts.map(function(p){return p.y-k*p.x;}))};
}
// days [{day, out, kwh}], excl: Set of days left out → the signature (pure).
// A day with less than a quarter of the median energy is a day the heating was off (before the
// season, the heater switched off): drawn, not fitted, not asked about.
// fitFrom (a day, optional): only the days from it are fitted and shown (sig.win); every day gets its
// expected value (8.0.0-beta.5: the experiments compare older days too).
function rocAnSignature(days,excl,fitFrom){
  excl=excl||new Set();
  const ok=(days||[]).filter(function(d){return isFinite(d.out)&&isFinite(d.kwh)&&d.kwh>=0;});
  const inW=function(d){return!fitFrom||d.day>=fitFrom;};
  const lim=0.25*rocAnMed(ok.filter(inW).map(function(d){return d.kwh;}));
  const use=ok.filter(function(d){return inW(d)&&!excl.has(d.day)&&!(d.kwh<lim);});
  const f=rocAnRobust(use.map(function(d){return{x:d.out,y:d.kwh};}));
  const pts=ok.map(function(d){const e=f?f.k*d.out+f.b:NaN,dev=isFinite(e)&&e>0?d.kwh/e-1:NaN,x=excl.has(d.day),off=d.kwh<lim;
    return Object.assign({},d,{exp:e,dev:dev,excl:x,off:off,flag:!x&&!off&&isFinite(dev)&&Math.abs(dev)>0.15});});
  const T0=f&&f.k<0?-f.b/f.k:NaN;
  const win=pts.filter(inW);
  return{pts:pts,win:win,n:use.length,off:win.filter(function(p){return p.off;}).length,k:f?f.k:NaN,b:f?f.b:NaN,T0:T0,sat:!!f&&(f.k>-0.2||!isFinite(T0)||T0>25)};
}
// the curve points of the journal → the curve (pure)
function rocAnCurve(J){
  const lastM=(J||[]).filter(function(j){return j.type==='manifold'&&!j.baseline;}).reduce(function(m,j){return Math.max(m,j.t);},-Infinity);
  const P=(J||[]).filter(function(j){return j.type==='point'&&isFinite(rocHcNum(j.out))&&isFinite(rocHcNum(j.flow));})
    .map(function(j){return{x:rocHcNum(j.out),y:rocHcNum(j.flow),t:j.t,old:j.t<lastM};}).sort(function(a,b){return a.x-b.x;});
  const use=P.filter(function(p){return!p.old;});
  const span=use.length?use[use.length-1].x-use[0].x:0;
  const f=use.length>=3&&span>=4-1e-9?rocAnFit(use):null,ok=!!f&&f.k<0;
  return{pts:P,n:use.length,span:span,k:ok?f.k:NaN,b:ok?f.b:NaN,ok:ok,at:function(x){return ok?f.k*x+f.b:NaN;}};
}
// is a curve point due now? (pure) → {out, flow} or null
function rocAnPointDue(R,C,J,flow){
  if(!R||R.kind!=='hold'||!isFinite(flow)||!isFinite(R.out.mean))return null;
  const b=R.rooms.find(function(r){return r.entity===R.bott;});
  if(!b||!(b.duty>=C.lower-1e-9&&b.duty<=C.ideal+1e-9))return null;
  const lastC=(J||[]).filter(function(j){return j.type==='heater'||j.type==='manifold';}).reduce(function(m,j){return Math.max(m,j.t);},-Infinity);
  const out=Math.round(R.out.mean*10)/10;
  if((J||[]).some(function(j){return j.type==='point'&&j.t>lastC&&Math.abs(rocHcNum(j.out)-out)<2;}))return null; // one per setting and per 2 °C
  return{out:out,flow:flow};
}
// the frost outlook (pure) → {cls, text, act} or null. fc: [{t, low}]
function rocAnOutlook(lang,fc,C,R,curve,now){
  const T=function(k,v){return rocAnT(lang,k,v);},deg=function(v){return rocHcFmt(lang,v,1)+' °C';};
  const t0=new Date(now||Date.now());t0.setHours(0,0,0,0);
  const next=(fc||[]).filter(function(d){return isFinite(d.low)&&d.t>=t0.getTime();}).slice(0,4);
  if(!next.length)return null;
  const min=next.reduce(function(m,d){return d.low<m.low?d:m;},next[0]);
  const pts=curve.pts.filter(function(p){return!p.old;}).sort(function(a,b){return b.t-a.t;});
  const ref=pts.length?pts[0].x:(R&&R.out?R.out.mean:NaN);
  if(!isFinite(ref))return null;
  const dd=ref-min.low,dl=new Date(min.t).toLocaleDateString(lang,{weekday:'long',day:'numeric',month:'numeric'});
  if(dd>=C.frost-1e-9){
    let act;
    if(curve.ok){const f=Math.round(curve.at(min.low)*2)/2;act=T('o_set',{f:rocHcFmt(lang,f,f%1?1:0)});}
    else if(R&&(R.kind==='raise'||R.kind==='edge'))act=T('o_raise');
    else act=T('o_watch');
    const dr=Math.round(dd*10)/10;
    return{cls:'cold',text:T('o_cold',{d:dl.charAt(0).toUpperCase()+dl.slice(1),t:deg(min.low),x:rocHcFmt(lang,dr,dr%1?1:0)+' °C'}),act:act};
  }
  // 8.0.0-beta.5: after the cold — the curve says less is enough again
  const fl=R&&R.flow&&rocHcNum(R.flow.v);
  if(curve.ok&&isFinite(fl)){const f=Math.round(curve.at(min.low)*2)/2;if(fl-f>=C.stepL-1e-9)return{cls:'calm back',text:T('o_calm',{t:deg(min.low)}),act:T('o_back',{f:rocHcFmt(lang,f,f%1?1:0),c:rocHcFmt(lang,fl,fl%1?1:0)})};}
  return{cls:'calm',text:T('o_calm',{t:deg(min.low)}),act:''};
}
// the forecast's coming lows (one call)
function rocAnForecast(hass,F){
  if(!F||!hass||!hass.states||!hass.states[F]||typeof hass.callWS!=='function')return Promise.resolve([]);
  return hass.callWS({type:'call_service',domain:'weather',service:'get_forecasts',service_data:{type:'daily'},target:{entity_id:F},return_response:true}).then(function(r){
    const x=r&&r.response&&r.response[F];
    return(x&&Array.isArray(x.forecast)?x.forecast:[]).map(function(d){return{t:Date.parse(d.datetime),low:rocHcNum(d.templow!=null?d.templow:d.temperature)};});
  }).catch(function(){return[];});
}
// the statistics, the journal and the forecast (three calls) → the analysis
function rocAnFetch(hass,cAll){
  const C=rocStCfg(hass,cAll);if(!C)return Promise.resolve(null);
  if(!hass||typeof hass.callWS!=='function')return Promise.reject(new Error('callWS'));
  const now=Date.now(),day=86400000,mid=new Date(now);mid.setHours(0,0,0,0);
  const from=mid.getTime()-ROC_AN_DAYS*day,fitFrom=rocAnDay(from);
  return rocStJournal(hass,C.journal,now-365*day,now+day).then(function(J0){
  // 8.0.0-beta.5: an experiment whose time is up gets its result first; the days its comparison needs are read too
  return rocExFinish(hass,C,J0,now).then(function(w){
  const J=J0.concat(w),ex=rocExOpen(rocExList(J)),run=ex&&!ex.done&&!rocExCut(ex,J,now).over?ex:null;
  const exFrom=ex?ex.t-ex.days*day-day:Infinity;
  const stats=C.energy&&C.outdoor?hass.callWS({type:'recorder/statistics_during_period',start_time:new Date(Math.min(from,exFrom)).toISOString(),end_time:mid.toISOString(),
    statistic_ids:[C.energy,C.outdoor],period:'day',types:['change','mean']}):Promise.resolve(null);
  const live=run&&now-run.t>=day?rocExWindow(hass,C,run.t,now).then(rocExSnap,function(){return null;}):Promise.resolve(null);
  return Promise.all([stats,live,rocAnForecast(hass,C.forecast)]).then(function(res){
    const st=res[0]||{},om={};
    (st[C.outdoor]||[]).forEach(function(r){om[rocAnDay(rocAnMs(r.start))]=rocHcNum(r.mean);});
    // Home Assistant also returns the day in progress (start = end_time): only whole days count
    const days=(st[C.energy]||[]).filter(function(r){return rocAnMs(r.start)<mid.getTime();}).map(function(r){const d=rocAnDay(rocAnMs(r.start));return{day:d,kwh:rocHcNum(r.change),out:om[d]};})
      .filter(function(d){return isFinite(d.out)&&isFinite(d.kwh);});
    const excl=new Set(J.filter(function(j){return j.type==='exclude'&&j.day;}).map(function(j){return String(j.day);}));
    const notes={};J.filter(function(j){return j.type==='note'&&j.day;}).forEach(function(j){notes[j.day]=String(j.text||'');});
    const sig=rocAnSignature(days,excl,fitFrom);sig.pts.forEach(function(p){p.note=notes[p.day]||'';});
    return{C:C,sig:sig,use:rocAnUse(days,fitFrom),curve:rocAnCurve(J),fc:res[2],journal:J,need:!(C.energy&&C.outdoor),at:now,exLive:res[1]};
  });
  });
  });
}
// the room that heats all the time it may now, or '' (pure)
function rocAnFull(R,C){const b=R&&R.rooms&&R.rooms.find(function(r){return r.entity===R.bott;});return b&&b.duty>=C.raise-1e-9?b.name:'';}
function rocAnLoad(card){
  const A=card._ad;if(!A)return;
  if(!rocStCfg(card._hass,card._config)){A.an={none:true};rocAdUpdate(card);return;}
  const now=Date.now();A.an={loading:true,at:now};rocAdUpdate(card);
  // 8.3.0: "heats all the time it may" comes from the strategy's window (read already, or read now without writing)
  const st=A.st&&A.st.data?Promise.resolve(A.st.data):rocStFetch(card._hass,card._config,false).then(function(x){return x&&x.R;}).catch(function(){return null;});
  Promise.all([rocAnFetch(card._hass,card._config),st]).then(function(z){const r=z[0];if(card._ad!==A)return;if(r)r.full=rocAnFull(z[1],r.C);A.an=r?Object.assign({data:r},{at:now}):{none:true};A.sig='';rocAdUpdate(card);})
    .catch(function(e){if(card._ad!==A)return;A.an={err:String((e&&(e.message||e.code))||e),at:now};A.sig='';rocAdUpdate(card);});
}
// 8.0.0-beta.6: CONSUMPTION — the heater's energy per day and per DEGREE-DAY: the day's kWh ÷ (ROC_AN_DD_BASE −
// the day's mean outdoor temperature, at least 1). Days with the heating off (under a quarter of the median) have no
// degree-day value. ma: the mean of the last 7 days that have one (4 at least). (pure)
const ROC_AN_DD_BASE=18;
function rocAnUse(days,from){
  const D=(days||[]).filter(function(d){return d.day>=from;}).sort(function(a,b){return a.day<b.day?-1:1;});
  const med=rocAnMed(D.map(function(d){return d.kwh;}));
  D.forEach(function(d,i){
    d.dd=d.kwh>=med*0.25?d.kwh/Math.max(1,ROC_AN_DD_BASE-d.out):NaN;
    const w=D.slice(Math.max(0,i-6),i+1).map(function(x){return x.dd;}).filter(isFinite);
    d.ma=w.length>=4?w.reduce(function(a,b){return a+b;},0)/w.length:NaN;
  });
  const sum=function(a){return a.reduce(function(x,d){return x+d.kwh;},0);};
  const y=new Date();y.setHours(0,0,0,0);y.setDate(y.getDate()-1);
  const last=D[D.length-1];
  return{days:D,y:last&&last.day===rocAnDay(y.getTime())?last.kwh:NaN,w7:D.length>=7?sum(D.slice(-7)):NaN,m30:sum(D),
    dd7:last?last.ma:NaN};
}
// 8.3.0: three or more neighbouring days off the line the same way (newest first in, newest first out) are one
// entry — a period, asked about once. day = its days joined by commas (what the note / leave-out buttons send). (pure)
function rocAnRuns(odd){
  const out=[],nx=function(a,b){return Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/86400000)===1;};
  const key=function(p){return[!!p.excl,p.note||'',p.dev>0].join('|');};
  for(let i=0;i<odd.length;){
    let j=i+1;while(j<odd.length&&nx(odd[j-1].day,odd[j].day)&&key(odd[j])===key(odd[i]))j++;
    const g=odd.slice(i,j);
    if(g.length>=3){const s=function(k){return g.reduce(function(a,p){return a+p[k];},0)/g.length;};
      out.push({run:true,days:g.map(function(p){return p.day;}).reverse(),day:g.map(function(p){return p.day;}).join(','),dev:s('dev'),kwh:s('kwh'),out:s('out'),exp:s('exp'),excl:g[0].excl,note:g[0].note,flag:true});}
    else g.forEach(function(p){out.push(p);});
    i=j;
  }
  return out;
}
function rocAnSpanLbl(lang,days){
  const f=function(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(d);return new Date(+m[1],+m[2]-1,+m[3]).toLocaleDateString(lang,{day:'numeric',month:'numeric'});};
  return f(days[0])+' – '+f(days[days.length-1]);
}
// a chart over the days (pure SVG): bars (kWh) or lines on the left scale, an optional series on a right scale,
// journal entries as dashed marks. o: {bars, lines:[{v, c, dash, dots}], right:{v, c, dash, unit}, marks:[{i, title}], tip(i)}
function rocAnDaySvg(lang,labels,o){
  const n=labels.length;if(!n)return'';
  const W=640,H=200,L=40,Rr=o.right?40:12,Tp=10,Bt=24,pw=W-L-Rr,ph=H-Tp-Bt,bw=pw/n;
  const X=function(i){return L+(i+0.5)*bw;};
  const vals=[].concat(o.bars||[],...(o.lines||[]).map(function(l){return l.v;})).filter(isFinite);
  let y0=o.bars?0:Math.floor(Math.min.apply(null,vals)*2)/2,y1=Math.max.apply(null,vals);
  const nice=function(v){const p=Math.pow(10,Math.floor(Math.log10(v||1))),m=v/p;return(m<=1?1:m<=2?2:m<=5?5:10)*p;};
  const st=nice((y1-y0)/4||1);y0=Math.floor(y0/st)*st;y1=Math.ceil(y1*1.05/st)*st||st;
  const Y=function(v){return Tp+(1-(v-y0)/(y1-y0))*ph;};
  let g='';
  for(let v=y0;v<=y1+1e-9;v+=st)g+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="rgba(255,255,255,.07)"/><text x="'+(L-6)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end">'+rocHcEsc(rocHcFmt(lang,v,st<1?1:0))+'</text>';
  if(o.right){
    const rv=o.right.v.filter(isFinite);let r0=Math.floor(Math.min.apply(null,rv)/2)*2,r1=Math.ceil(Math.max.apply(null,rv)/2)*2;if(r1-r0<4)r1=r0+4;
    const RY=function(v){return Tp+(1-(v-r0)/(r1-r0))*ph;},rs=Math.max(2,Math.ceil((r1-r0)/4/2)*2);
    for(let v=r0;v<=r1;v+=rs)g+='<text x="'+(W-Rr+6)+'" y="'+(RY(v)+4).toFixed(1)+'" class="r">'+rocHcEsc(rocHcFmt(lang,v,0))+'</text>';
    if(r0<0&&r1>0)g+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+RY(0).toFixed(1)+'" y2="'+RY(0).toFixed(1)+'" stroke="'+o.right.c+'" stroke-opacity=".25" stroke-dasharray="2 3"/>';
    o.right.Y=RY;
  }
  (o.marks||[]).forEach(function(m){g+='<line x1="'+X(m.i).toFixed(1)+'" x2="'+X(m.i).toFixed(1)+'" y1="'+Tp+'" y2="'+(Tp+ph)+'" stroke="#c39bff" stroke-opacity=".7" stroke-dasharray="3 3"><title>'+rocHcEsc(m.title)+'</title></line><circle cx="'+X(m.i).toFixed(1)+'" cy="'+(Tp+2)+'" r="3" fill="#c39bff"><title>'+rocHcEsc(m.title)+'</title></circle>';});
  if(o.bars)o.bars.forEach(function(v,i){if(!isFinite(v))return;const w=Math.min(14,bw*0.7),y=Y(Math.max(0,v));g+='<rect x="'+(X(i)-w/2).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+Math.max(0,Y(0)-y).toFixed(1)+'" rx="2" fill="'+(o.barC&&o.barC[i]||'#6aa8ff')+'"/>';});
  const path=function(v,Yf){let d='',on=false;v.forEach(function(x,i){if(!isFinite(x)){on=false;return;}d+=(on?'L':'M')+X(i).toFixed(1)+' '+Yf(x).toFixed(1);on=true;});return d;};
  if(o.right)g+='<path d="'+path(o.right.v,o.right.Y)+'" fill="none" stroke="'+o.right.c+'" stroke-width="1.5" stroke-dasharray="'+(o.right.dash||'')+'"/>';
  (o.lines||[]).forEach(function(l){
    g+='<path d="'+path(l.v,Y)+'" fill="none" stroke="'+l.c+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+(l.dash||'')+'"/>';
    if(l.dots)l.v.forEach(function(x,i){if(isFinite(x))g+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(x).toFixed(1)+'" r="3" fill="'+l.c+'"/>';});
  });
  const step=Math.max(1,Math.ceil(n/8));
  labels.forEach(function(lb,i){if((n-1-i)%step===0)g+='<text x="'+X(i).toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle">'+rocHcEsc(lb)+'</text>';});
  // 8.0.0-beta.7: hover / tap — a column per day the full height of the plot; the guide line and the tip follow it
  g+='<line class="an-gd" x1="0" x2="0" y1="'+Tp+'" y2="'+(Tp+ph)+'" stroke="rgba(255,255,255,.45)" stroke-width="1" visibility="hidden"/>';
  labels.forEach(function(lb,i){g+='<rect class="an-hit" data-an-x="'+X(i).toFixed(1)+'" data-an-tip="'+rocHcEsc(o.tip(i))+'" x="'+(L+i*bw).toFixed(1)+'" y="'+Tp+'" width="'+bw.toFixed(1)+'" height="'+ph+'" fill="transparent"/>';});
  return'<div class="an-ch"><svg class="an-svg" viewBox="0 0 '+W+' '+H+'" role="img">'+g+'</svg><div class="an-tip" hidden></div></div>';
}
// the tip of a day chart: the column under the pointer (or the finger) → its text above the plot, the guide line on it
function rocAnTip(root,t){
  const hit=t&&t.closest?t.closest('.an-hit'):null;
  [].forEach.call(root.querySelectorAll('.an-ch'),function(ch){
    const tip=ch.querySelector('.an-tip'),gd=ch.querySelector('.an-gd');
    if(!hit||!ch.contains(hit)){if(!tip.hidden){tip.hidden=true;gd.setAttribute('visibility','hidden');}return;}
    const x=hit.getAttribute('data-an-x');gd.setAttribute('x1',x);gd.setAttribute('x2',x);gd.setAttribute('visibility','visible');
    const p=hit.getAttribute('data-an-tip').split(' · ');tip.innerHTML='<b>'+rocHcEsc(p[0])+'</b>'+p.slice(1).map(function(s){return'<span>'+rocHcEsc(s)+'</span>';}).join('');tip.hidden=false;
    const w=ch.clientWidth||640,px=+x/640*w,tw=tip.offsetWidth||0; // rocAnDaySvg's viewBox is 640 wide
    tip.style.left=Math.max(0,Math.min(w-tw,px-tw/2))+'px';
  });
}
function rocAnUseHtml(lang,D){
  const U=D.use,T=function(k,v){return rocHcEsc(rocAnT(lang,k,v));};
  if(!U||!U.days.length)return'';
  const P=U.days,lb=P.map(function(d){const m=/^(\d+)-(\d+)-(\d+)$/.exec(d.day);return m?(+m[3])+'. '+(+m[2])+'.':d.day;});
  const kwh=function(v,d){return isFinite(v)?rocHcFmt(lang,v,d)+' kWh':'—';},deg=function(v){return rocHcFmt(lang,v,1)+' °C';};
  const idx={};P.forEach(function(d,i){idx[d.day]=i;});
  const marks=(D.journal||[]).filter(function(j){return j.type==='heater'||j.type==='manifold'||j.type==='room'||(j.type==='experiment'&&j.state==='start');}).map(function(j){
    const i=idx[rocAnDay(j.t)];return i==null?null:{i:i,title:rocAnDayLbl(lang,rocAnDay(j.t))+' · '+(j.summary||j.type)};}).filter(Boolean);
  const kp=function(l,v){return'<div><span>'+T(l)+'</span><b>'+rocHcEsc(v)+'</b></div>';};
  let h='<div class="hm-card an-use"><h4>'+T('use')+'</h4><div class="st-sub">'+T('use_x',{n:rocHcEsc(rocStPl(lang,'day',P.length))})+'</div>'
    +'<div class="hl-kpi">'+kp('u_y',kwh(U.y,1))+kp('u_7',kwh(U.w7,0))+kp('u_30',kwh(U.m30,0))+kp('u_dd',kwh(U.dd7,2))+'</div>';
  h+='<div class="an-cap">'+T('u_a')+'</div>'+rocAnDaySvg(lang,lb,{bars:P.map(function(d){return d.kwh;}),barC:P.map(function(d){return isFinite(d.dd)?'#6aa8ff':'#5b636d';}),marks:marks,
    tip:function(i){return rocAnT(lang,'u_tip',{d:rocAnDayLbl(lang,P[i].day),e:kwh(P[i].kwh,1),o:deg(P[i].out)});}});
  h+='<div class="an-cap">'+T('u_b',{b:ROC_AN_DD_BASE})+'</div>'+rocAnDaySvg(lang,lb,{lines:[{v:P.map(function(d){return d.dd;}),c:'#6aa8ff',dots:true},{v:P.map(function(d){return d.ma;}),c:'#ffb35c',dash:'2 4'}],
    right:{v:P.map(function(d){return d.out;}),c:'#8fd9a6',dash:'7 4'},marks:marks,
    tip:function(i){return rocAnT(lang,'u_tip2',{d:rocAnDayLbl(lang,P[i].day),i:isFinite(P[i].dd)?rocHcFmt(lang,P[i].dd,2):'—',m:isFinite(P[i].ma)?rocHcFmt(lang,P[i].ma,2):'—',o:deg(P[i].out)});}});
  h+='<div class="an-lg"><span><i class="b"></i>'+T('u_day')+'</span><span><i class="m"></i>'+T('u_ma')+'</span><span><i class="o"></i>'+T('u_out')+'</span>'+(marks.length?'<span><i class="j"></i>'+T('u_mk')+'</span>':'')+'</div>';
  if(D.full)h+='<p class="an-sat">'+T('u_sat',{r:rocHcEsc(D.full)})+'</p>'; // 8.3.0: from the strategy's window, not from the slope
  return h+'</div>';
}
// the signature as a small SVG chart (the line, the days, the ones that stand out)
function rocAnSvg(lang,sig){
  const P=sig.win||sig.pts;if(!P.length)return'';
  const W=640,H=240,L=46,Rr=12,Tp=12,Bt=30;
  let x0=Math.min.apply(null,P.map(function(p){return p.out;})),x1=Math.max.apply(null,P.map(function(p){return p.out;}));
  if(x1-x0<4){const c=(x0+x1)/2;x0=c-2;x1=c+2;}x0=Math.floor(x0-1);x1=Math.ceil(x1+1);
  const y1=Math.ceil(Math.max.apply(null,P.map(function(p){return p.kwh;}))*1.15/10)*10||10;
  const X=function(v){return L+(v-x0)/(x1-x0)*(W-L-Rr);},Y=function(v){return Tp+(1-v/y1)*(H-Tp-Bt);};
  let g='';
  for(let v=0;v<=y1;v+=y1/4)g+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="rgba(255,255,255,.07)"/><text x="'+(L-6)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end">'+Math.round(v)+'</text>';
  const st=Math.max(1,Math.round((x1-x0)/6));
  for(let v=Math.ceil(x0);v<=x1;v+=st)g+='<text x="'+X(v).toFixed(1)+'" y="'+(H-10)+'" text-anchor="middle">'+rocHcEsc(rocHcFmt(lang,v,0))+'</text>';
  if(isFinite(sig.k))g+='<line x1="'+X(x0).toFixed(1)+'" y1="'+Y(Math.max(0,sig.k*x0+sig.b)).toFixed(1)+'" x2="'+X(x1).toFixed(1)+'" y2="'+Y(Math.max(0,sig.k*x1+sig.b)).toFixed(1)+'" stroke="#6aa8ff" stroke-width="2" stroke-dasharray="6 5"/>';
  P.forEach(function(p){
    const c=p.excl?'none':(p.off?'#5b636d':(p.flag?'#ffb35c':'#d6d9de')),s=p.excl?' stroke="#7d8590" stroke-width="1.5"':'';
    g+='<circle cx="'+X(p.out).toFixed(1)+'" cy="'+Y(p.kwh).toFixed(1)+'" r="'+(p.flag?6:4.5)+'" fill="'+c+'"'+s+'><title>'+rocHcEsc(rocAnDayLbl(lang,p.day)+' · '+rocHcFmt(lang,p.kwh,1)+' kWh · '+rocHcFmt(lang,p.out,1)+' °C')+'</title></circle>';
  });
  return'<svg class="an-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+rocHcEsc(rocAnT(lang,'sig'))+'">'+g+'<text x="'+(W-Rr)+'" y="'+(H-10)+'" text-anchor="end">°C</text><text x="4" y="'+(Tp+4)+'">kWh</text></svg>';
}
function rocAnHtml(card){
  const A=card._ad,lang=A.lang,T=function(k,v){return rocHcEsc(rocAnT(lang,k,v));};
  const an=A.an||{};
  if(an.none||!rocStCfg(card._hass,card._config))return'<div class="hm-msg">'+rocHcEsc(rocStT(lang,'setup'))+'</div>';
  if(an.err)return'<div class="hm-msg">'+T('err',{e:an.err})+'</div><button class="hl-back" data-hm="an-reload">'+rocHcEsc(rocStT(lang,'reload'))+'</button>';
  if(!an.data)return'<div class="hm-msg">'+T('loading')+'</div>';
  const D=an.data,S=D.sig,C=D.C,kwh=function(v){return rocHcFmt(lang,v,1)+' kWh';},deg=function(v){return rocHcFmt(lang,v,1)+' °C';};
  let h='';
  if(D.need)h+='<div class="hm-msg">'+T('need')+'</div>';
  else{
    h+=rocAnUseHtml(lang,D); // 8.0.0-beta.6
    h+='<div class="hm-card an-sig"><h4>'+T('sig')+'</h4><div class="st-sub">'+T('sig_x',{n:rocHcEsc(rocStPl(lang,'day',ROC_AN_DAYS))})+'</div>'+rocAnSvg(lang,S);
    if(isFinite(S.k)&&!S.sat)h+='<p>'+T('sig_k',{k:rocHcFmt(lang,-S.k,1),t:rocHcFmt(lang,S.T0,0)})+'</p>';
    if(S.sat&&isFinite(S.k)){const c0=Math.max(0,S.k*ROC_AN_DD_BASE+S.b);h+='<p>'+(S.k>-0.2?T('base0',{c:rocHcFmt(lang,S.b,0)}):T('base',{k:rocHcFmt(lang,-S.k,1),c:rocHcFmt(lang,c0,0)}))+'</p>';} // 8.3.0
    if(S.off)h+='<p class="st-sub">'+T('sig_off',{n:rocHcEsc(rocStPl(lang,'day',S.off))})+'</p>';
    if(S.n<C.sigDays)h+='<p class="st-sub">'+T('sig_few',{n:rocHcEsc(rocStPl(lang,'day',S.n)),m:rocHcEsc(rocStPl(lang,'day',C.sigDays))})+'</p>';
    h+='</div>';
    // the days that stand out: newest first; the ones without a note or a "leave out" ask what changed
    const odd=(S.win||S.pts).filter(function(p){return p.flag||p.excl;}).sort(function(a,b){return a.day<b.day?1:-1;});
    h+='<div class="hm-card an-odd"><h4>'+T('odd')+'</h4>'+(odd.length?rocAnRuns(odd).map(function(p){
      const pc=isFinite(p.dev)?(p.dev>0?'+':'−')+Math.abs(Math.round(p.dev*100))+' %':'';
      let x='<div class="an-d'+(p.excl?' ex':'')+'"><div><b>'+(p.run?T('run_x',{d:rocHcEsc(rocAnSpanLbl(lang,p.days)),n:rocHcEsc(rocStPl(lang,'day',p.days.length)),p:pc}):T('odd_x',{d:rocHcEsc(rocAnDayLbl(lang,p.day)),e:kwh(p.kwh),o:deg(p.out),p:pc}))+'</b>'+(p.run?'':isFinite(p.exp)?' <span>'+T('expected',{e:kwh(p.exp)})+'</span>':'')+'</div>';
      if(p.excl)x+='<div class="st-sub">'+T('left')+(p.note?' · '+rocHcEsc(p.note):'')+'</div>';
      else if(p.note)x+='<div class="st-sub">'+rocHcEsc(p.note)+'</div>';
      else if(A.anNote===p.day)x+='<div class="st-ed"><input type="text" data-an-text maxlength="200" value="'+rocHcEsc(A.anText||'')+'" placeholder="'+T('note_ph')+'"><button data-hm="an-save">'+T('save')+'</button><button data-hm="an-cancel">'+T('cancel')+'</button></div>';
      else x+='<div class="an-q"><span>'+T(p.run?'run_q':'what')+'</span><button class="st-chg" data-hm="an-note" data-v="'+rocHcEsc(p.day)+'">'+T('add_note')+'</button><button class="st-chg" data-hm="an-excl" data-v="'+rocHcEsc(p.day)+'">'+T('leave')+'</button></div>';
      return x+'</div>';
    }).join(''):'<div class="st-sub">'+T('odd_none')+'</div>')+'</div>';
  }
  // your heating curve
  const K=D.curve;
  h+='<div class="hm-card an-cv"><h4>'+T('curve')+'</h4>';
  if(K.ok){const o1=-10,o2=5;h+='<p>'+T('curve_ok',{o:deg(o1),f:rocHcFmt(lang,Math.round(K.at(o1)*2)/2,1),o2:deg(o2),f2:rocHcFmt(lang,Math.round(K.at(o2)*2)/2,1)})+'</p>';}
  else if(K.n>=3)h+='<p>'+T('curve_span',{s:deg(K.span)})+'</p>';
  else h+='<p>'+T('curve_n',{n:K.n})+'</p>';
  if(K.pts.length)h+='<div class="an-pts">'+K.pts.map(function(p){return'<span class="'+(p.old?'old':'')+'" title="'+rocHcEsc(new Date(p.t).toLocaleDateString(lang)+(p.old?' · '+rocAnT(lang,'old'):''))+'">'+T('pt',{o:deg(p.x),f:rocHcFmt(lang,p.y,p.y%1?1:0)})+'</span>';}).join('')+'</div>';
  h+='<div class="st-sub">'+T('curve_x',{l:C.lowerP,i:C.idealP})+'</div></div>';
  return h+rocExHtml(card,D); // 8.0.0-beta.5
}
const ROC_AN_CSS='.an-use,.an-sig,.an-odd,.an-cv{grid-column:1/-1}.an-use .hl-kpi{margin:8px 0 4px}.an-cap{font-size:12px;color:var(--secondary-text-color,#9aa3ad);margin-top:12px}.an-svg text.r{fill:#8fd9a6}'
  +'.an-lg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:11px;color:var(--secondary-text-color,#9aa3ad)}.an-lg i{display:inline-block;width:14px;height:0;margin-right:5px;vertical-align:middle;border-top:2px solid #6aa8ff}.an-lg i.m{border-top:2px dotted #ffb35c}.an-lg i.o{border-top:2px dashed #8fd9a6}.an-lg i.j{border-top:2px dashed #c39bff}'
  +'.an-ch{position:relative}.an-ch .an-svg{touch-action:pan-y}.an-tip{position:absolute;top:-4px;z-index:2;pointer-events:none;background:var(--card-background-color,#1c1f24);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:5px 9px;font-size:12px;line-height:1.4;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.4)}.an-tip b{display:block;font-weight:600}.an-tip span{display:block;color:var(--secondary-text-color,#9aa3ad)}.an-tip[hidden]{display:none}'
  +'.an-svg{width:100%;height:auto;display:block;margin:6px 0}.an-svg text{font-size:11px;fill:var(--secondary-text-color,#9aa3ad)}'
  +'.hm-card p{margin:6px 0;font-size:13px;line-height:1.5}.an-sat{color:#ffb877}.an-d{padding:8px 0;border-top:1px solid rgba(255,255,255,.06);display:flex;flex-direction:column;gap:6px}.an-d b{font-weight:500;font-size:13px}.an-d span{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}.an-d.ex b{opacity:.6}'
  +'.an-q{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.an-q span{flex:1 1 100%;color:#ffb877!important}.an-q .st-chg{width:auto}'
  +'.an-pts{display:flex;gap:6px;flex-wrap:wrap}.an-pts span{border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:3px 10px;font-size:12px;font-variant-numeric:tabular-nums}.an-pts span.old{opacity:.5;text-decoration:line-through}'
  +'.st-out{grid-column:1/-1}.st-out.cold{border-color:rgba(106,168,255,.5);background:rgba(106,168,255,.06)}.st-out b{color:#6aa8ff}';
// "what changed that day?" → a note with the day, or the day left out of the signature
function rocAnWrite(card,type,d){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C||!d||!d.day)return;
  if(type==='note'){d={day:d.day,text:String(d.text||'').trim()};if(!d.text)return;}
  else if(type==='exclude')d={day:d.day};else return;
  if(!C.journal||!hass.states[C.journal]){A.an={err:rocStT(A.lang,'no_journal',{e:C.journal||'calendar'}),at:Date.now()};A.sig='';rocAdUpdate(card);return;}
  A.anNote='';A.anText='';A.an={loading:true,at:Date.now()};A.sig='';rocAdUpdate(card);
  Promise.all(String(d.day).split(',').map(function(day){const e=Object.assign({},d,{day:day}); // 8.3.0: a period is several days
    return Promise.resolve(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent(type,e,rocStSummary(A.lang,C,Object.assign({type:type},e))))));}))
    .then(function(){setTimeout(function(){if(card._ad===A)rocAnLoad(card);},800);},function(e){if(card._ad!==A)return;A.an={err:String((e&&e.message)||e),at:Date.now()};A.sig='';rocAdUpdate(card);});
}
function rocAnSubmit(card){const A=card._ad;if(!A||!A.anNote)return;const i=A.el.querySelector('[data-an-text]');rocAnWrite(card,'note',{day:A.anNote,text:i?i.value:A.anText});}
// ---- Heating experiments (8.0.0-beta.5, HEATING_STRATEGY_PLAN.md decision 11, S4) --------------
// Change ONE thing ("heat the kitchen to 21 °C"), let it run a few days; the card compares those
// days with as many days before: the heater's energy corrected for the weather (against the
// signature), each room's share of the allowed time, each room against its target. Then keep it
// or revert it.
// Journal entries `experiment` (one id): `start` {change, room?, days, before} — the before is a
// snapshot taken at the start, because the recorder forgets after ~10 days; `done` {after, cut} —
// written by the card (an admin opening the sheet) once the days are over or a heater / manifold
// change cut the experiment short (a change mixes two changes); then `keep` / `revert` / `stop`.
// A snapshot: {rooms: {climate: [share, how far below target °C]}, h: allowed hours, o: outdoor °C}.
const ROC_EX_DEF_DAYS=5,ROC_EX_MAX_DAYS=10; // the recorder keeps ~10 days: the "after" must still be there
const ROC_EX_STR={
  en:{ex:'Experiments',ex_x:'Change one thing — say, heat the kitchen to 21 °C — and let it run. The card compares those days with as many days before: the heater\'s energy corrected for the weather, each room\'s share of the allowed time, each room against its target. Leave the heater and the manifold alone meanwhile.',
    ex_start:'Start an experiment',ex_what:'What you change',ex_ph:'e.g. heat the kitchen to 21 °C',ex_room:'The room it concerns',ex_none:'— none —',ex_days:'Days',
    ex_go:'Start',ex_need:'Say what you change.',ex_busy:'Reading the days before…',ex_self:'Make the change yourself — the card only records and compares.',
    ex_run:'Running: {c}',ex_day:'Day {d} of {n} · since {s}',ex_soon:'The comparison starts after the first day.',ex_sofar:'So far, against the {n} before:',ex_stop:'Stop it',
    ex_done:'Finished: {c}',ex_keep:'Keep it',ex_revert:'Revert it',ex_rev_x:'Reverting is up to you: change it back, the card records it.',
    ex_cut:'Cut short on {d} by a change of the {w} — compared over {n}.',ex_w_heater:'heater',ex_w_manifold:'manifold',
    ex_spoilt:'The {w} was changed on {d}, less than a day into the experiment — two changes cannot be told apart. Stop it and start again.',
    ex_nohist:'Home Assistant no longer has the history of these days — the comparison could not be made.',
    v_better:'It helped',v_worse:'It made things worse',v_same:'No clear effect',
    a_better:'Keep it.',a_worse:'Revert it.',a_same:'It made no difference you could measure — keep it only if you like it better.',
    t_bott:'{r}, the bottleneck, heated {a} → {b} of the allowed time.',t_lost:'Stopped holding its target: {r}.',t_gained:'Holds its target now: {r}.',t_hold:'Every room held its target.',
    t_en:'The heater used {p} {m} than the weather would say ({ka} → {kb} kWh a day at {oa} → {ob}).',t_more:'more',t_less:'less',t_en_same:'The heater used as much as the weather would say ({ka} → {kb} kWh a day at {oa} → {ob}).',
    t_en_none:'The heater\'s energy needs at least 2 whole days on each side.',
    th_room:'Room',th_share:'Share of the allowed time',th_temp:'Below the target',holds:'holds',
    past:'Past experiments',st_keep:'kept',st_revert:'reverted',st_stop:'stopped',
    banner_run:'An experiment is running: {c} · day {d} of {n}. No curve point is saved meanwhile.',banner_done:'The experiment "{c}" is over — the result is in the Analysis tab.',
    j_start:'Experiment · {c} ({n})',j_done:'Experiment over · {c}',j_keep:'Experiment kept · {c}',j_revert:'Experiment reverted · {c}',j_stop:'Experiment stopped · {c}'},
  cs:{ex:'Pokusy',ex_x:'Změň jednu věc — třeba dotápěj kuchyň na 21 °C — a nech ji běžet. Karta porovná ty dny se stejným počtem dní předtím: energii kotle očištěnou o počasí, kolik povoleného času topila která místnost a jak držela cíl. Kotel ani rozdělovač mezitím neměň.',
    ex_start:'Začít pokus',ex_what:'Co měníš',ex_ph:'např. kuchyň na 21 °C',ex_room:'Místnost, které se týká',ex_none:'— žádná —',ex_days:'Dní',
    ex_go:'Začít',ex_need:'Napiš, co měníš.',ex_busy:'Načítám dny předtím…',ex_self:'Změnu udělej sám — karta ji jen zapíše a porovná.',
    ex_run:'Běží: {c}',ex_day:'Den {d} z {n} · od {s}',ex_soon:'Porovnání začne po prvním dni.',ex_sofar:'Zatím, proti {n} předtím:',ex_stop:'Ukončit',
    ex_done:'Skončil: {c}',ex_keep:'Ponechat',ex_revert:'Vrátit',ex_rev_x:'Vrácení je na tobě: nastav to zpět, karta to zapíše.',
    ex_cut:'Předčasně ukončeno {d} změnou {w} — porovnáno za {n}.',ex_w_heater:'kotle',ex_w_manifold:'rozdělovače',
    ex_spoilt:'Změna {w} {d} přišla ani ne den po začátku pokusu — dvě změny od sebe nejde odlišit. Ukonči ho a začni znovu.',
    ex_nohist:'Home Assistant už historii těch dní nemá — porovnat to nešlo.',
    v_better:'Pomohlo to',v_worse:'Zhoršilo to',v_same:'Bez jasného účinku',
    a_better:'Ponech to.',a_worse:'Vrať to.',a_same:'Měřitelný rozdíl to neudělalo — ponech to, jen když ti to tak vyhovuje víc.',
    t_bott:'{r}, úzké hrdlo, topila {a} → {b} povoleného času.',t_lost:'Přestala držet cíl: {r}.',t_gained:'Teď drží cíl: {r}.',t_hold:'Všechny místnosti cíl udržely.',
    t_en:'Kotel spotřeboval o {p} {m}, než by odpovídalo počasí ({ka} → {kb} kWh denně při {oa} → {ob}).',t_more:'víc',t_less:'méně',t_en_same:'Kotel spotřeboval tolik, kolik odpovídá počasí ({ka} → {kb} kWh denně při {oa} → {ob}).',
    t_en_none:'Energie kotle potřebuje aspoň 2 celé dny na každé straně.',
    th_room:'Místnost',th_share:'Podíl povoleného času',th_temp:'Pod cílem',holds:'drží',
    past:'Předchozí pokusy',st_keep:'ponecháno',st_revert:'vráceno',st_stop:'ukončeno',
    banner_run:'Běží pokus: {c} · den {d} z {n}. Body křivky se mezitím neukládají.',banner_done:'Pokus „{c}“ skončil — výsledek je v záložce Analýza.',
    j_start:'Pokus · {c} ({n})',j_done:'Pokus skončil · {c}',j_keep:'Pokus ponechán · {c}',j_revert:'Pokus vrácen · {c}',j_stop:'Pokus ukončen · {c}'}
};
function rocExT(lang,k,v){const t=ROC_EX_STR[lang]||ROC_EX_STR.en;let s=t[k]!=null?t[k]:(ROC_EX_STR.en[k]!=null?ROC_EX_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
function rocExSummary(lang,e){const c=String(e.change||'');return e.state==='start'?rocExT(lang,'j_start',{c:c,n:rocStPl(lang,'day',rocHcNum(e.days)||ROC_EX_DEF_DAYS)}):rocExT(lang,'j_'+(/^(done|keep|revert|stop)$/.test(e.state)?e.state:'done'),{c:c});}
// the journal → the experiments, oldest first (pure)
function rocExList(J){
  const by={},L=[];
  (J||[]).filter(function(j){return j.type==='experiment'&&j.id;}).sort(function(a,b){return a.t-b.t;}).forEach(function(j){
    if(j.state==='start'){if(!by[j.id]){by[j.id]={id:String(j.id),t:j.t,change:String(j.change||''),room:j.room||'',days:Math.max(1,Math.min(ROC_EX_MAX_DAYS,rocHcNum(j.days)||ROC_EX_DEF_DAYS)),before:j.before||null,done:null,decision:null};L.push(by[j.id]);}}
    else{const x=by[j.id];if(!x)return;if(j.state==='done'){if(!x.done)x.done=j;}else if(/^(keep|revert|stop)$/.test(j.state)&&!x.decision)x.decision={state:j.state,t:j.t};}
  });
  return L;
}
function rocExOpen(L){for(let i=L.length-1;i>=0;i--)if(!L[i].decision)return L[i];return null;}         // not decided yet
function rocExActive(L,now,J){const x=rocExOpen(L);return x&&!x.done&&!rocExCut(x,J,now).over?x:null;} // running now
// where the experiment ends: its days, or the first heater / manifold change after it began (pure)
function rocExCut(ex,J,now){
  const D=86400000,end=ex.t+ex.days*D;
  const by=(J||[]).filter(function(j){return(j.type==='heater'||j.type==='manifold')&&!j.baseline&&j.t>ex.t&&j.t<end;}).sort(function(a,b){return a.t-b.t;})[0]||null;
  const e=by?by.t:end;
  return{end:e,by:by,over:(now||Date.now())>=e};
}
// a window of rocStWindow → a snapshot (pure)
function rocExSnap(W){
  const r={};(W.rooms||[]).forEach(function(x){r[x.entity]=[isFinite(x.duty)?Math.round(x.duty*1000)/1000:null,isFinite(x.deficit)?Math.round(x.deficit*100)/100:null];});
  return{rooms:r,h:Math.round(W.allowedMs/360000)/10,o:isFinite(W.out)?Math.round(W.out*10)/10:null};
}
// before × after → the verdict (pure). sig: the signature (rocAnSignature) for the energy, or null
function rocExVerdict(ex,after,afterEnd,C,sig){
  const B=ex.before&&ex.before.rooms||{},A=after&&after.rooms||{},tol=C.tol+1e-9;
  const rooms=C.rooms.map(function(r){const b=B[r.entity]||[],a=A[r.entity]||[];
    return{entity:r.entity,name:r.name,role:r.role,dA:rocHcNum(b[0]),dB:rocHcNum(a[0]),gA:rocHcNum(b[1]),gB:rocHcNum(a[1])};});
  const ev=rooms.filter(function(r){return r.role==='evaluated'&&isFinite(r.dA)&&isFinite(r.dB);});
  const bott=ev.reduce(function(m,r){return!m||r.dA>m.dA?r:m;},null);
  const holds=function(g){return!isFinite(g)||g<=tol;};
  const lost=ev.filter(function(r){return holds(r.gA)&&!holds(r.gB);}),gained=ev.filter(function(r){return!holds(r.gA)&&holds(r.gB);});
  const dB=bott?bott.dB-bott.dA:NaN;
  // the heater's energy against the signature, the whole days on each side (a day counts by its middle)
  let energy=null;
  if(sig&&isFinite(sig.k)){
    const len=afterEnd-ex.t,mid=function(p){const m=/^(\d+)-(\d+)-(\d+)$/.exec(p.day);return m?new Date(+m[1],+m[2]-1,+m[3],12).getTime():NaN;};
    const pick=function(a,b){return sig.pts.filter(function(p){const t=mid(p);return t>=a&&t<b&&!p.off&&!p.excl&&isFinite(p.exp)&&p.exp>0;});};
    const pA=pick(ex.t-len,ex.t),pB=pick(ex.t,afterEnd);
    if(pA.length>=2&&pB.length>=2){
      const sum=function(l,k){return l.reduce(function(s,p){return s+p[k];},0);};
      const rA=sum(pA,'kwh')/sum(pA,'exp'),rB=sum(pB,'kwh')/sum(pB,'exp');
      energy={pct:rB/rA-1,ka:sum(pA,'kwh')/pA.length,kb:sum(pB,'kwh')/pB.length,oa:sum(pA,'out')/pA.length,ob:sum(pB,'out')/pB.length};
    }else energy={none:true};
  }
  let kind='same';
  if(lost.length||dB>=0.05)kind='worse';
  else if(dB<=-0.05||gained.length)kind='better';
  return{kind:kind,rooms:rooms,bott:bott,lost:lost,gained:gained,energy:energy};
}
// the verdict as sentences (pure) → {cls, title, lines[], advice}
function rocExText(lang,V,C){
  const T=function(k,v){return rocExT(lang,k,v);},pc=function(v){return isFinite(v)?Math.round(v*100)+' %':'—';},deg=function(v){return rocHcFmt(lang,v,1)+' °C';};
  const L=[];
  if(V.bott)L.push(T('t_bott',{r:V.bott.name,a:pc(V.bott.dA),b:pc(V.bott.dB)}));
  if(V.lost.length)L.push(T('t_lost',{r:V.lost.map(function(r){return r.name;}).join(', ')}));
  if(V.gained.length)L.push(T('t_gained',{r:V.gained.map(function(r){return r.name;}).join(', ')}));
  if(!V.lost.length&&!V.gained.length&&V.rooms.some(function(r){return r.role==='evaluated';}))L.push(T('t_hold'));
  const E=V.energy;
  if(E&&E.none)L.push(T('t_en_none'));
  else if(E){const v={ka:rocHcFmt(lang,E.ka,1),kb:rocHcFmt(lang,E.kb,1),oa:deg(E.oa),ob:deg(E.ob)};
    L.push(Math.abs(E.pct)<0.03?T('t_en_same',v):T('t_en',Object.assign(v,{p:Math.round(Math.abs(E.pct)*100)+' %',m:T(E.pct>0?'t_more':'t_less')})));}
  return{cls:V.kind,title:T('v_'+V.kind),lines:L,advice:T('a_'+V.kind)};
}
// the history over [a, b] → a snapshot (one call)
function rocExWindow(hass,C,a,b){
  const rooms=rocStRoomsNow(hass,C);
  return rocStHist(hass,C,rooms,a,b).then(function(H){
    const sr=rocStSeries(C,rooms,H||{},b);
    return rocStWindow({cfg:C,rooms:sr.rooms,blocked:sr.blocked,outdoor:sr.outdoor,outages:sr.outages},a,b);
  });
}
// admins: an experiment whose time is up (or that a change cut short) gets its "after" → Promise [entries written]
const rocExWriting=new Set();
function rocExFinish(hass,C,J,now){
  const S=hass&&hass.states||{};
  if(!C.journal||!S[C.journal]||!hass.user||!hass.user.is_admin)return Promise.resolve([]);
  const x=rocExOpen(rocExList(J));if(!x||x.done)return Promise.resolve([]);
  const cut=rocExCut(x,J,now);if(!cut.over||rocExWriting.has(x.id))return Promise.resolve([]);
  rocExWriting.add(x.id);
  const lang=rocHcLang(hass),D=86400000;
  const write=function(d){const e=Object.assign({state:'done',id:x.id,change:x.change},d);
    return Promise.resolve(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent('experiment',e,rocExSummary(lang,e),cut.end)))).then(function(){return[Object.assign({type:'experiment',t:cut.end},e)];});};
  const by=cut.by?{by:cut.by.type}:{};
  if(cut.end-x.t<D)return write(Object.assign({spoilt:true,cut:cut.end},by)).catch(function(){rocExWriting.delete(x.id);return[];});
  return rocExWindow(hass,C,x.t,cut.end).then(function(W){
    return write(Object.assign(W.allowedMs<6*3600000?{nohist:true}:{after:rocExSnap(W)},{cut:cut.end},by));
  }).catch(function(){rocExWriting.delete(x.id);return[];});
}
// start: the snapshot of the days before, then the entry
function rocExStart(card){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C)return;
  const q=function(s){return A.el.querySelector(s);};
  const ch=String((q('[data-ex-change]')||{}).value||A.exChange||'').trim(),room=String((q('[data-ex-room]')||{}).value||''),days=Math.max(1,Math.min(ROC_EX_MAX_DAYS,Math.round(parseFloat((q('[data-ex-days]')||{}).value)||ROC_EX_DEF_DAYS)));
  if(!ch){A.exMsg=rocExT(A.lang,'ex_need');A.sig='';rocAdUpdate(card);return;}
  if(!C.journal||!hass.states[C.journal]){A.exMsg=rocStT(A.lang,'no_journal',{e:C.journal||'calendar'});A.sig='';rocAdUpdate(card);return;}
  const now=Date.now(),D=86400000;
  A.exMsg=rocExT(A.lang,'ex_busy');A.exBusy=true;A.sig='';rocAdUpdate(card);
  rocExWindow(hass,C,now-days*D,now).then(function(W){
    const e={state:'start',id:'x'+now,change:ch,days:days,before:rocExSnap(W)};if(room)e.room=room;
    return hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent('experiment',e,rocExSummary(A.lang,e),now,now+days*D)));
  }).then(function(){if(card._ad!==A)return;A.exForm=false;A.exMsg='';A.exBusy=false;A.exChange='';setTimeout(function(){if(card._ad===A)rocAnLoad(card);},800);},
    function(e){if(card._ad!==A)return;A.exBusy=false;A.exMsg=String((e&&e.message)||e);A.sig='';rocAdUpdate(card);});
}
// keep / revert / stop
function rocExDecide(card,state){
  const A=card._ad,hass=card._hass,C=rocStCfg(hass,card._config);if(!A||!C||!A.an||!A.an.data)return;
  const x=rocExOpen(rocExList(A.an.data.journal));if(!x||!/^(keep|revert|stop)$/.test(state))return;
  const e={state:state,id:x.id,change:x.change};
  A.an={loading:true,at:Date.now()};A.sig='';rocAdUpdate(card);
  Promise.resolve(hass.callService('calendar','create_event',Object.assign({entity_id:C.journal},rocStEvent('experiment',e,rocExSummary(A.lang,e)))))
    .then(function(){setTimeout(function(){if(card._ad===A)rocAnLoad(card);},800);},function(err){if(card._ad!==A)return;A.an={err:String((err&&err.message)||err),at:Date.now()};A.sig='';rocAdUpdate(card);});
}
// the Analysis tab's Experiments card
function rocExHtml(card,D){
  const A=card._ad,lang=A.lang,T=function(k,v){return rocHcEsc(rocExT(lang,k,v));},C=D.C,now=D.at,Dm=86400000;
  const L=rocExList(D.journal),x=rocExOpen(L);
  const dl=function(t){return rocHcEsc(new Date(t).toLocaleDateString(lang,{weekday:'short',day:'numeric',month:'numeric'}));};
  let h='<div class="hm-card ex-c"><h4>'+T('ex')+'</h4>';
  const table=function(V){
    const pc=function(v){return isFinite(v)?Math.round(v*100)+' %':'—';},g=function(v){return!isFinite(v)?'—':(v<=C.tol+1e-9?T('holds'):rocHcEsc(rocHcFmt(lang,v,1))+' °C');};
    return'<table class="ex-t"><tr><th>'+T('th_room')+'</th><th>'+T('th_share')+'</th><th>'+T('th_temp')+'</th></tr>'+V.rooms.filter(function(r){return r.role!=='excluded';}).map(function(r){
      return'<tr'+(x&&x.room===r.entity?' class="on"':'')+'><td>'+rocHcEsc(r.name)+'</td><td>'+pc(r.dA)+' → '+pc(r.dB)+'</td><td>'+g(r.gA)+' → '+g(r.gB)+'</td></tr>';}).join('')+'</table>';
  };
  const verdict=function(V,cls){const X=rocExText(lang,V,C);
    return'<div class="ex-v '+X.cls+(cls?' '+cls:'')+'"><b>'+rocHcEsc(X.title)+'</b>'+X.lines.map(function(l){return'<p>'+rocHcEsc(l)+'</p>';}).join('')+'</div>'+table(V);};
  if(x&&!x.done){
    const cut=rocExCut(x,D.journal,now),d=Math.min(x.days,Math.floor((now-x.t)/Dm)+1);
    h+='<div class="ex-h"><b>'+T('ex_run',{c:x.change})+'</b><span>'+T('ex_day',{d:d,n:x.days,s:dl(x.t)})+'</span></div>';
    if(cut.over)h+='<p class="st-sub">'+rocHcEsc(rocAnT(lang,'loading'))+'</p>';
    else if(D.exLive&&now-x.t>=Dm){h+='<p class="st-sub">'+T('ex_sofar',{n:rocHcEsc(rocStPl(lang,'day',x.days))})+'</p>'+verdict(rocExVerdict(x,D.exLive,now,C,D.need?null:D.sig),'sofar');}
    else h+='<p class="st-sub">'+T('ex_soon')+'</p>';
    h+='<div class="an-q"><button class="st-chg" data-hm="ex-stop">'+T('ex_stop')+'</button></div>';
  }else if(x&&x.done){
    const dn=x.done;
    h+='<div class="ex-h"><b>'+T('ex_done',{c:x.change})+'</b><span>'+dl(x.t)+' – '+dl(rocHcNum(dn.cut)||dn.t)+'</span></div>';
    const w=T(dn.by==='manifold'?'ex_w_manifold':'ex_w_heater');
    if(dn.spoilt)h+='<p class="an-sat">'+T('ex_spoilt',{w:w,d:dl(rocHcNum(dn.cut)||dn.t)})+'</p><div class="an-q"><button class="st-chg" data-hm="ex-stop">'+T('ex_stop')+'</button></div>';
    else if(dn.nohist||!dn.after)h+='<p class="an-sat">'+T('ex_nohist')+'</p><div class="an-q"><button class="st-chg" data-hm="ex-stop">'+T('ex_stop')+'</button></div>';
    else{
      const V=rocExVerdict(x,dn.after,rocHcNum(dn.cut)||dn.t,C,D.need?null:D.sig),X=rocExText(lang,V,C);
      if(dn.by)h+='<p class="st-sub">'+T('ex_cut',{d:dl(rocHcNum(dn.cut)),w:w,n:rocHcEsc(rocStPl(lang,'day',Math.round((rocHcNum(dn.cut)-x.t)/Dm*2)/2))})+'</p>';
      h+=verdict(V)+'<p class="st-a">'+rocHcEsc(X.advice)+'</p><div class="an-q"><button class="st-chg" data-hm="ex-keep">'+T('ex_keep')+'</button><button class="st-chg" data-hm="ex-revert">'+T('ex_revert')+'</button></div><div class="st-sub">'+T('ex_rev_x')+'</div>';
    }
  }else if(A.exForm){
    const rs=C.rooms.filter(function(r){return r.role!=='excluded';});
    h+='<div class="ex-f"><label>'+T('ex_what')+'<input type="text" data-ex-change maxlength="120" value="'+rocHcEsc(A.exChange||'')+'" placeholder="'+T('ex_ph')+'"></label>'
      +'<label>'+T('ex_room')+'<select data-ex-room><option value="">'+T('ex_none')+'</option>'+rs.map(function(r){return'<option value="'+rocHcEsc(r.entity)+'"'+(A.exRoom===r.entity?' selected':'')+'>'+rocHcEsc(r.name)+'</option>';}).join('')+'</select></label>'
      +'<label>'+T('ex_days')+'<input type="number" data-ex-days min="1" max="'+ROC_EX_MAX_DAYS+'" step="1" value="'+rocHcEsc(A.exDays||ROC_EX_DEF_DAYS)+'"></label></div>'
      +'<div class="st-sub">'+T('ex_self')+'</div>'+(A.exMsg?'<p class="an-sat">'+rocHcEsc(A.exMsg)+'</p>':'')
      +'<div class="an-q"><button class="st-chg" data-hm="ex-go"'+(A.exBusy?' disabled':'')+'>'+T('ex_go')+'</button><button class="st-chg" data-hm="ex-cancel">'+rocHcEsc(rocAnT(lang,'cancel'))+'</button></div>';
  }else h+='<p>'+T('ex_x')+'</p><div class="an-q"><button class="st-chg" data-hm="ex-new">'+T('ex_start')+'</button></div>';
  const past=L.filter(function(e){return e.decision;}).slice(-5).reverse();
  if(past.length)h+='<div class="hm-lbl">'+T('past')+'</div>'+past.map(function(e){
    const V=e.done&&e.done.after?rocExVerdict(e,e.done.after,rocHcNum(e.done.cut)||e.done.t,C,null):null;
    return'<div class="hm-row"><span>'+dl(e.t)+' · '+rocHcEsc(e.change)+'</span><b>'+T('st_'+e.decision.state)+(V?' · '+T('v_'+V.kind):'')+'</b></div>';}).join('');
  return h+'</div>';
}
// the Strategy tab's line about an experiment
function rocExBanner(lang,J,now){
  const L=rocExList(J),x=rocExOpen(L);if(!x)return'';
  if(x.done||rocExCut(x,J,now).over)return rocExT(lang,'banner_done',{c:x.change});
  return rocExT(lang,'banner_run',{c:x.change,d:Math.min(x.days,Math.floor((now-x.t)/86400000)+1),n:x.days});
}
const ROC_EX_CSS='.ex-c{grid-column:1/-1}.ex-h{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;margin:4px 0}.ex-h b{font-weight:600}.ex-h span{font-size:12px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.ex-v{border-left:3px solid #7d8590;padding:4px 0 4px 10px;margin:8px 0}.ex-v.better{border-color:#5fd38d}.ex-v.worse{border-color:#ff7a6b}.ex-v.sofar{opacity:.85}.ex-v b{font-size:14px}.ex-v p{margin:4px 0}'
  +'.ex-t{width:100%;border-collapse:collapse;font-size:12px;font-variant-numeric:tabular-nums;margin:6px 0}.ex-t th{text-align:left;font-weight:500;color:var(--secondary-text-color,#9aa3ad);padding:3px 6px 3px 0}.ex-t td{padding:3px 6px 3px 0;border-top:1px solid rgba(255,255,255,.06)}.ex-t tr.on td{color:#8fd9a6}'
  +'.ex-f{display:grid;grid-template-columns:2fr 1.4fr .6fr;gap:8px;margin:6px 0}.ex-f label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--secondary-text-color,#9aa3ad)}'
  +'.ex-f input,.ex-f select{font:inherit;font-size:13px;color:inherit;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:6px 8px}@media(max-width:560px){.ex-f{grid-template-columns:1fr}}';
// ---- The heater guard (8.3.0) --------------------------------------------------------------------
// Does the heater really heat when Versatile Thermostat calls it? VTherm's central boiler sensor is
// only its REQUEST. On 2026-12-23 Home Assistant restarted while the heater's relay was unavailable:
// the one "turn on" was lost, VTherm said "on" for hours and the flat got cold without a word.
// Four faults, found from the states alone (and, for the third, the phases' last hour):
//   relay — called, but the relay VTherm switches is off;     gone  — called, the relay does not answer;
//   power — called, the relay is on (or unknown), no phase draws anything (heating.log.boiler_phases);
//   stuck — not called, but the relay is on.
// The relay is read from VTherm itself (central_boiler_manager.service_activate), nothing to set up.
// Shown on the overview, on the floor plan, in the house panel and on the heating button's badge;
// heating.heater_alert: false hides it there (the settings check still lists it).
// The same comparison over the past finds the OUTAGES the strategy leaves out of its verdict.
const ROC_HG_MIN={relay:3,gone:3,stuck:5};
const ROC_HG_JOIN=5*60000,ROC_HG_RECOVER=6*3600000;
const ROC_HG_STR={
  en:{t_relay:'The heater is not heating',t_gone:'The heater is not heating',t_power:'The heater draws no current',t_stuck:'The heater runs although no room calls it',
    x_relay:'Called since {t}, but its relay is off.',x_gone:'Called since {t}, but its relay does not answer.',x_power:'Called since {t}, but it draws no current. Check its breaker.',x_stuck:'Its relay has been on since {t}.',
    room:'{r} {c} °C, target {g} °C.',on:'Turn the heater on',off:'Turn the heater off',busy:'Sent…',open:'Open heating',
    b_fault:'not heating',waits:'Waiting for heat',b_idle:'on, drawing nothing now',s_out:'Left out of the verdict — the heater was called but did not heat: {l}.'},
  cs:{t_relay:'Kotel netopí',t_gone:'Kotel netopí',t_power:'Kotel nebere proud',t_stuck:'Kotel běží, i když ho nikdo nevolá',
    x_relay:'Od {t} ho termostat volá, ale relé je vypnuté.',x_gone:'Od {t} ho termostat volá, ale relé neodpovídá.',x_power:'Od {t} ho termostat volá, ale nebere proud. Zkontroluj jistič.',x_stuck:'Relé je zapnuté od {t}.',
    room:'{r} {c} °C, cíl {g} °C.',on:'Zapnout kotel',off:'Vypnout kotel',busy:'Odesláno…',open:'Otevřít topení',
    b_fault:'netopí',waits:'Čeká na teplo',b_idle:'zapnutý, teď nebere proud',s_out:'Do verdiktu se nepočítá doba, kdy byl kotel volaný, ale netopil: {l}.'}
};
function rocHgT(lang,k,v){const t=ROC_HG_STR[lang]||ROC_HG_STR.en;let s=t[k]!=null?t[k]:(ROC_HG_STR.en[k]!=null?ROC_HG_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
// what VTherm calls to switch the heater: {domain, service, entity, data} for a switch it turns on / off, else null
function rocHgCall(bs,on){
  const m=bs&&bs.attributes&&bs.attributes.central_boiler_manager,s=m&&typeof m==='object'?m[on?'service_activate':'service_deactivate']:null;
  if(!s||typeof s!=='object'||!/^(switch|input_boolean)\.[a-z0-9_]+$/.test(String(s.entity_id||'')))return null;
  const d=String(s.service_domain||''),n=String(s.service_name||'');
  return n===(on?'turn_on':'turn_off')&&/^(switch|input_boolean|homeassistant)$/.test(d)?{domain:d,service:n,entity:String(s.entity_id),data:s.data&&typeof s.data==='object'?s.data:{}}:null;
}
function rocHgRelay(bs){const c=rocHgCall(bs,true);return c?c.entity:'';}
// the largest current of the heater's phases now; NaN when a phase is missing or unavailable
function rocHgAmps(hass,ids){
  let mx=NaN;for(const id of ids||[]){const v=rocHcNum(hass.states[id]&&hass.states[id].state);if(!isFinite(v))return NaN;mx=isFinite(mx)?Math.max(mx,Math.abs(v)):Math.abs(v);}
  return mx;
}
// The fault now, or null (pure). bz: rocAdBoilerLoad's result — how long the phases have been idle.
function rocHgState(hass,cAll,house,bz,now){
  now=now||Date.now();
  const S=(hass&&hass.states)||{},bs=house&&house.boiler&&S[house.boiler];if(!bs)return null;
  const id=rocHgRelay(bs),rs=id&&S[id],L=rocAdLog(cAll),A=rocHgAmps({states:S},L.boilerPhases);
  const at=function(st){const t=Date.parse((st&&(st.last_changed||st.last_updated))||'');return isFinite(t)?t:NaN;};
  const f=function(kind,since){return{kind:kind,since:since,relay:id,call:kind==='relay'?rocHgCall(bs,true):(kind==='stuck'?rocHgCall(bs,false):null)};};
  if(bs.state==='on'){
    if(rs&&rs.state!=='on'){
      const t=Math.max(at(bs),at(rs)),k=rs.state==='off'?'relay':'gone';
      return now-t>=ROC_HG_MIN[k]*60000&&!(A>=ROC_AD_IDLE_A)?f(k,t):null; // a heater that draws current heats, whatever the relay says
    }
    const p=rocHgPower(bs,A,bz,now);
    return p?f('power',p.since):null;
  }
  if(bs.state==='off'&&rs&&rs.state==='on'){
    const t=Math.max(at(bs),at(rs));
    return now-t>=ROC_HG_MIN.stuck*60000&&!(A<ROC_AD_IDLE_A)?f('stuck',t):null;
  }
  return null;
}
// Called for ROC_AD_IDLE_MIN and no phase at ROC_AD_IDLE_A or more for as long — from the phases' history:
// a meter's noise of a few hundredths of an ampere keeps changing the state, so its last_changed says
// nothing. An electric heater idles on its own thermostat for a while — hence the long window.
function rocHgPower(bs,amps,bz,now){
  if(!bs||bs.state!=='on'||!(amps<ROC_AD_IDLE_A)||!bz||!isFinite(bz.idle)||now-bz.at>=ROC_AD_BZ_TTL*2)return null;
  const t=Date.parse(bs.last_changed||bs.last_updated||''),m=isFinite(t)?(now-t)/60000:NaN;
  return bz.idle>=ROC_AD_IDLE_MIN&&m>=ROC_AD_IDLE_MIN?{called:m,since:Math.max(t,now-(bz.full?m:bz.idle)*60000)}:null;
}
// title and sentence of a fault; the coldest room (against its target) says how much it matters
function rocHgText(hass,lang,f,rooms){
  const d=new Date(f.since),today=new Date().toDateString()===d.toDateString();
  const tm=d.toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'})),t=today?tm:d.toLocaleDateString(lang,{day:'numeric',month:'numeric'})+' '+tm;
  let w=null;
  if(f.kind!=='stuck')(rooms||[]).forEach(function(r){const m=rocHcModel(hass.states[r.entity]),g=m.target-m.cur;if(m.on&&isFinite(g)&&g>0&&(!w||g>w.g))w={g:g,r:r,m:m};});
  return{title:rocHgT(lang,'t_'+f.kind),text:rocHgT(lang,'x_'+f.kind,{t:t})+(w?' '+rocHgT(lang,'room',{r:rocHpName(hass,w.r),c:rocHcFmt(lang,w.m.cur),g:rocHcFmt(lang,w.m.target)}):'')};
}
// the house entities, remembered: finding VTherm's walks the whole registry, and the pages ask on every update
function rocHgHouse(card){
  const h=card._hass,c=card._hgH;
  if(c&&c.e===h.entities&&c.c===card._config&&(!c.h.boiler||h.states[c.h.boiler])&&c.h.relay===rocHgRelay(c.h.boiler&&h.states[c.h.boiler]))return c.h;
  const n=rocHpHouse(h,card._config);card._hgH={e:h.entities,c:card._config,h:n};return n;
}
// the card's fault now, as the pages show it (null: none, or heating.heater_alert: false)
function rocHgNow(card,house){
  const H=card._config&&card._config.heating;if(H&&H.heater_alert===false)return null;
  return rocHgState(card._hass,card._config,house||rocHgHouse(card),card._adBz);
}
// one word for the heater: what it does, not only what VTherm asks of it
function rocHgWord(lang,bs,f,amps){
  if(f&&f.kind!=='stuck')return{t:rocHgT(lang,'b_fault'),c:'bad'};
  if(bs.state==='on')return amps<ROC_AD_IDLE_A?{t:rocHgT(lang,'b_idle'),c:''}:{t:rocHpT(lang,'b_on'),c:'hot'};
  return f?{t:rocHpT(lang,'b_on'),c:'bad'}:{t:rocHpT(lang,'b_off'),c:''};
}
const ROC_HG_CSS='.roc-hg{display:flex;align-items:center;gap:12px 16px;flex-wrap:wrap;box-sizing:border-box;border-radius:14px;padding:12px 14px 12px 18px;background:#4a1719;color:#fff;font:15px/1.4 var(--paper-font-body1_-_font-family,system-ui,sans-serif);--mdc-icon-size:30px;}'
  +'.roc-hg[hidden]{display:none;}.roc-hg.stuck{background:#4a3410;}.roc-hg>ha-icon{flex:none;color:#ffb4b4;}.roc-hg.stuck>ha-icon{color:#ffd08a;}.roc-hg .hg-t{flex:1 1 220px;min-width:0;}.roc-hg .hg-t b{display:block;font-size:18px;font-weight:600;}.roc-hg .hg-t span{color:#ffd9d9;}.roc-hg.stuck .hg-t span{color:#ffe7c2;}'
  +'.roc-hg .hg-b{display:flex;gap:8px;flex-wrap:wrap;}.roc-hg button{min-height:46px;border:0;border-radius:12px;padding:0 18px;font:inherit;font-weight:600;cursor:pointer;background:rgba(255,255,255,.14);color:#fff;-webkit-tap-highlight-color:transparent;}.roc-hg button.go{background:#ffd9d9;color:#3a0d0f;}.roc-hg.stuck button.go{background:#ffe0ad;color:#33230a;}.roc-hg button:disabled{opacity:.6;cursor:default;}.roc-hg button:focus-visible{outline:2px solid #fff;outline-offset:2px;}'
  +'.roc-ov>.roc-hg{grid-area:al;}.roc-ov-side>.roc-hg.in{flex:1 0 auto;border-radius:14px;padding:14px 16px;align-content:space-between;}.roc-hg.in>ha-icon{display:none;}.roc-hg.in .hg-t{flex:1 1 100%;}.roc-hg.in .hg-t b{font-size:21px;}.roc-hg.in .hg-b{flex:1 1 100%;}.roc-hg.in button{flex:1 1 auto;padding:0 10px;}';
function rocHgHtml(lang,f,x,open,busy){
  const E=rocHcEsc;
  return'<ha-icon icon="'+(f.kind==='stuck'?'mdi:alert-outline':'mdi:fire-off')+'"></ha-icon><div class="hg-t"><b>'+E(x.title)+'</b><span>'+E(x.text)+'</span></div>'
    +'<div class="hg-b">'+(f.call?'<button type="button" class="go" data-hg="call"'+(busy?' disabled':'')+'>'+E(rocHgT(lang,busy?'busy':(f.kind==='stuck'?'off':'on')))+'</button>':'')
    +(open?'<button type="button" data-hg="open">'+E(rocHgT(lang,'open'))+'</button>':'')+'</div>';
}
function rocHgClick(card,e){
  const b=e.target&&e.target.closest&&e.target.closest('[data-hg]');if(!b||b.disabled)return;
  if(e.stopPropagation)e.stopPropagation();
  if(b.getAttribute('data-hg')==='open'){rocHpOpen(card);return;}
  const f=rocHgNow(card);if(!f||!f.call)return;
  card._hgBusy=Date.now();
  Promise.resolve(card._hass.callService(f.call.domain,f.call.service,Object.assign({},f.call.data,{entity_id:f.call.entity}))).catch(function(){card._hgBusy=0;});
  rocHgPaint(card);if(card._hp)rocHpUpdate(card);
}
function rocHgBusy(card){return!!card._hgBusy&&Date.now()-card._hgBusy<20000;}
// The overview's alert: a row of its own above everything, there only while there is a fault.
function rocHgPaint(card){
  const sr=card.shadowRoot,root=sr&&sr.querySelector('[data-ov-root]');if(!root||!card._hass)return;
  const f=rocHgNow(card);let el=root.querySelector('[data-hg-ov]');
  // 8.4.0: a page with the weather in its column shows the alert in the weather's place — the rooms do not move
  const wx=root.querySelector('[data-ov-wx]');
  if(wx){
    wx.classList.toggle('min',!!f);
    if(!f){if(el)el.remove();return;}
    if(!el){el=document.createElement('div');el.setAttribute('data-hg-ov','');el.setAttribute('role','alert');el.addEventListener('click',function(e){rocHgClick(card,e);});const at=wx.closest('.roc-ovpair')||wx;at.parentNode.insertBefore(el,at);} // 8.7.0: over the whole line the weather shares
    const lg=rocHcLang(card._hass);el.className='roc-hg in '+f.kind;
    rocHtml(el,rocHgHtml(lg,f,rocHgText(card._hass,lg,f,rocHpRooms(card._config,rocFpCfgAny(card._config,-1))),true,rocHgBusy(card)));
    return;
  }
  if(!f){if(el){el.remove();if(card._hgGrid){root.style.gridTemplateAreas=card._hgGrid.a;root.style.gridTemplateRows=card._hgGrid.r;}}card._hgGrid=null;return;}
  if(!el){
    const a=root.style.gridTemplateAreas,n=(/"([^"]*)"|'([^']*)'/.exec(a)||['','gr'])[1]||'gr';
    card._hgGrid={a:a,r:root.style.gridTemplateRows};
    root.style.gridTemplateAreas='"'+n.trim().split(/\s+/).map(function(){return'al';}).join(' ')+'" '+a;
    root.style.gridTemplateRows='auto '+card._hgGrid.r;
    el=document.createElement('div');el.setAttribute('data-hg-ov','');el.setAttribute('role','alert');
    el.addEventListener('click',function(e){rocHgClick(card,e);});
    root.insertBefore(el,root.firstChild);
  }
  const lang=rocHcLang(card._hass);el.className='roc-hg '+f.kind;
  rocHtml(el,rocHgHtml(lang,f,rocHgText(card._hass,lang,f,rocHpRooms(card._config,rocFpCfgAny(card._config,-1))),true,rocHgBusy(card)));
}
// While the overview or the plan shows and there is a heater, look every minute: a fault is a state
// that LASTS, so no state change announces it. Reads the phases' history only when they are idle now.
function rocHgWatch(card){
  const hass=card._hass,cAll=card._config,house=hass&&rocHgHouse(card),bs=house&&house.boiler&&hass.states[house.boiler];
  const on=!!bs&&card.isConnected&&(card._ovActive||card._fpActive)&&!(cAll.heating&&cAll.heating.heater_alert===false);
  if(!on){if(card._hgT){clearTimeout(card._hgT);card._hgT=null;}return;}
  if(bs.state==='on'&&rocHgAmps(hass,rocAdLog(cAll).boilerPhases)<ROC_AD_IDLE_A)rocAdBoilerLoad(card);
  if(card._hgT)return;
  card._hgT=setTimeout(function(){card._hgT=null;
    if(!card.isConnected)return;
    if(card._ovActive)rocOvLensUpdate(card);else if(card._fpActive)rocFpDockUpdate(card);},60000);
}
// ---- the past: when was the heater called but did not heat (pure) ----
// boiler, relay: [[ms, state]]; idle: [[from, to]] spans in which no phase drew anything. → [[from, to]]
function rocHgOutages(boiler,relay,idle,from,to){
  const cut=[from,to],raw=[];
  (boiler||[]).concat(relay||[]).forEach(function(p){if(p[0]>from&&p[0]<to)cut.push(p[0]);});
  (idle||[]).forEach(function(p){p.forEach(function(t){if(t>from&&t<to)cut.push(t);});});
  cut.sort(function(a,b){return a-b;});
  const inI=function(t){return(idle||[]).some(function(p){return t>=p[0]&&t<p[1];});};
  const span=function(test,min){
    const o=[];for(let i=0;i<cut.length-1;i++){if(cut[i+1]<=cut[i]||!test(cut[i]))continue;const l=o[o.length-1];if(l&&cut[i]-l[1]<=ROC_HG_JOIN)l[1]=cut[i+1];else o.push([cut[i],cut[i+1]]);}
    return o.filter(function(p){return p[1]-p[0]>=min*60000;});
  };
  const called=function(t){return rocStAt(boiler||[],t)==='on';};
  if((relay||[]).length)span(function(t){const r=rocStAt(relay,t);return called(t)&&r!==undefined&&r!=='on';},5).forEach(function(p){raw.push(p);});
  span(function(t){return called(t)&&inI(t);},ROC_AD_IDLE_MIN).forEach(function(p){raw.push(p);});
  raw.sort(function(a,b){return a[0]-b[0];});
  const out=[];raw.forEach(function(p){const l=out[out.length-1];if(l&&p[0]<=l[1]+ROC_HG_JOIN)l[1]=Math.max(l[1],p[1]);else out.push(p.slice());});
  return out;
}
// five-minute statistics of the phases (their maximum) → the spans in which every phase was idle (pure)
function rocHgIdleSpans(stats,ids){
  const by={};
  for(const id of ids||[]){const R=stats&&stats[id];if(!Array.isArray(R)||!R.length)return[];R.forEach(function(r){const t=rocAnMs(r.start),v=rocHcNum(r.max);if(!isFinite(t)||!isFinite(v))return;const b=by[t]||(by[t]={n:0,m:0});b.n++;b.m=Math.max(b.m,Math.abs(v));});}
  const out=[],n=(ids||[]).length;if(!n)return out;
  Object.keys(by).map(Number).sort(function(a,b){return a-b;}).forEach(function(t){if(by[t].n<n||by[t].m>=ROC_AD_IDLE_A)return;const l=out[out.length-1];if(l&&t-l[1]<1000)l[1]=t+300000;else out.push([t,t+300000]);});
  return out;
}
function rocHgSpanText(lang,l){
  const d=function(t){return new Date(t).toLocaleDateString(lang,{day:'numeric',month:'numeric'});},h=function(t){return new Date(t).toLocaleTimeString(lang,rocTO({hour:'2-digit',minute:'2-digit'}));};
  return l.map(function(p){return d(p[0])+' '+h(p[0])+'–'+h(p[1])+' ('+rocHcDur(lang,Math.round((p[1]-p[0])/60000))+')';}).join(', ');
}
// ---- The house panel's last 24 hours (v8.4.0) -----------------------------------------------------
// One sentence that says how the heating did, and the picture behind it: the rooms' temperatures, when
// heating was not allowed, and when the heater ran or was called and did not heat. Everything comes from
// what the strategy reads already (one history call and the phases' statistics); consumption stays in the
// administration.
const ROC_HD_H=24,ROC_HD_TTL=600000,ROC_HD_COLORS=['#c98500','#3987e5','#199e70','#9085e9'];
const ROC_HD_STR={
  en:{day:'Last 24 hours',pause:'Heating not allowed',heater:'Heater',fault:'Not heating',mode:'House mode',details:'Details',loading:'Reading the last day…',none:'No history to show yet.',
    h_out:'The heater did not heat for {d}',x_out:'It was called from {a} to {b} and did not heat.',x_drop:'{r} dropped by {d}°.',
    h_low:'{r} does not reach its target',x_low:'It heats at full power and is still {d}° short.',
    h_warm:'{r} is warming up',x_warm:'{c}°, target {g}°.',h_ok:'Every room holds its temperature',h_off:'The heating is off',h_pause:'The heating is paused',x_run:'In the last 24 hours the heater ran {d}.',share:'{p}% of the day',aria:'Temperatures and the heater over the last 24 hours.'},
  cs:{day:'Posledních 24 hodin',pause:'Topit se nesmí',heater:'Kotel',fault:'Netopí',mode:'Režim domu',details:'Podrobnosti',loading:'Načítám poslední den…',none:'Zatím není z čeho kreslit.',
    h_out:'Kotel {d} netopil',x_out:'Od {a} do {b} ho termostat volal, ale netopil.',x_drop:'{r}: teplota klesla o {d}°.',
    h_low:'{r}: teplo nestačí',x_low:'Topí naplno, a přesto chybí {d}°.',
    h_warm:'Dohřívá se {r}',x_warm:'{c}°, cíl {g}°.',h_ok:'Všechny místnosti drží teplotu',h_off:'Topení je vypnuté',h_pause:'Topení má pauzu',x_run:'Za posledních 24 hodin kotel topil {d}.',share:'za den {p} % času',aria:'Teploty a chod kotle za posledních 24 hodin.'}
};
function rocHdT(lang,k,v){const t=ROC_HD_STR[lang]||ROC_HD_STR.en;let s=t[k]!=null?t[k]:(ROC_HD_STR.en[k]!=null?ROC_HD_STR.en[k]:k);if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
// what to read: the strategy's setup; without one the rooms and the house entities found by themselves
function rocHdCfg(hass,cAll){
  const C=rocStCfg(hass,cAll);if(C)return C;
  const h=rocHpHouse(hass,cAll);
  return{rooms:rocHpRooms(cAll,null).map(function(r){return{entity:r.entity,name:rocHpName(hass,r),role:'evaluated',flowmeter:''};}),blocked:h.mode?{entity:h.mode,state:'Stopped'}:null,
    boiler:h.boiler||'',relay:h.relay||'',phases:rocAdLog(cAll).boilerPhases,outdoor:'',flow:''};
}
// the spans [from, to] in which test(state) held (pure); rows: [[ms, state]]
function rocHdSpans(rows,from,to,test){
  const o=[];
  (rows||[]).forEach(function(p,i){const a=Math.max(p[0],from),b=Math.min(i+1<rows.length?rows[i+1][0]:to,to);if(!(b>a)||!test(p[1]))return;const l=o[o.length-1];if(l&&a-l[1]<1000)l[1]=b;else o.push([a,b]);});
  return o;
}
// a minus b (pure)
function rocHdMinus(a,b){
  let o=a.map(function(p){return p.slice();});
  (b||[]).forEach(function(c){const n=[];o.forEach(function(p){if(c[1]<=p[0]||c[0]>=p[1]){n.push(p);return;}if(c[0]>p[0])n.push([p[0],c[0]]);if(c[1]<p[1])n.push([c[1],p[1]]);});o=n;});
  return o;
}
function rocHdLen(l){return l.reduce(function(s,p){return s+p[1]-p[0];},0);}
// the history → what the picture and the sentence need (pure). inp: {now, from, cfg, rooms:[{entity,name,role,ema,power}], blocked, boiler, relay, outages}
function rocHdModel(inp){
  const from=inp.from,to=inp.now,C=inp.cfg,bl=C.blocked;
  const pauses=bl?rocHdSpans(inp.blocked,from,to,function(s){return s===bl.state;}):[];
  const faults=(inp.outages||[]).map(function(p){return[Math.max(p[0],from),Math.min(p[1],to)];}).filter(function(p){return p[1]>p[0];});
  const src=(inp.relay||[]).length?inp.relay:inp.boiler,runs=rocHdMinus(rocHdSpans(src,from,to,function(s){return s==='on'||s==='heating';}),faults);
  const allowed=to-from-rocHdLen(pauses);
  const rooms=inp.rooms.map(function(r){
    const T=(r.ema||[]).filter(function(p){return isFinite(p[1])&&p[1]>2;}),v0=rocStAt(T,from),pts=[];
    if(isFinite(v0))pts.push([from,v0]);
    T.forEach(function(p){if(p[0]>from&&p[0]<=to)pts.push(p);});
    if(pts.length)pts.push([to,pts[pts.length-1][1]]);
    // the mean power, weighted by time, over the time heating was allowed
    let e=0;const P=(r.power||[]).filter(function(p){return isFinite(p[1]);});
    P.forEach(function(p,i){const a=Math.max(p[0],from),b=Math.min(i+1<P.length?P[i+1][0]:to,to);if(b>a)e+=rocHdLen(rocHdMinus([[a,b]],pauses))*Math.max(0,Math.min(100,p[1]));});
    return{entity:r.entity,name:r.name,role:r.role,pts:pts,share:P.length&&allowed>3600000?e/allowed:NaN};
  });
  return{from:from,to:to,pauses:pauses,faults:faults,runs:runs,rooms:rooms,heater:!!src.length};
}
// The sentence at the top (pure): the last outage of the day, a room that falls short, one that warms up, or all is well.
function rocHdHead(lang,M,live,paused){
  const T=function(k,v){return rocHdT(lang,k,v);},E=live.filter(function(r){return r.role!=='excluded'&&r.role!=='passive';});
  const tm=function(t){return new Date(t).toLocaleTimeString(lang,rocTO({hour:'numeric',minute:'2-digit'}));},f1=function(v){return rocHcFmt(lang,v,1);};
  if(M){
    const F=M.faults.filter(function(p){return p[1]-p[0]>=1200000;}),f=F[F.length-1];
    if(f){
      let w=null;M.rooms.forEach(function(r){const a=rocStAt(r.pts,f[0]);let lo=Infinity;r.pts.forEach(function(p){if(p[0]>=f[0]&&p[0]<=f[1]+3600000)lo=Math.min(lo,p[1]);});if(isFinite(a)&&a-lo>=0.2&&(!w||a-lo>w.d))w={r:r.name,d:a-lo};});
      return{kind:'out',title:T('h_out',{d:rocHcDur(lang,Math.round((f[1]-f[0])/60000))}),text:T('x_out',{a:tm(f[0]),b:tm(f[1])})+(w?' '+T('x_drop',{r:w.r,d:f1(w.d)}):'')};
    }
  }
  if(paused)return{kind:'pause',title:T('h_pause'),text:M&&M.heater?T('x_run',{d:rocHcDur(lang,rocHdLen(M.runs)/60000)||'0 min'}):''};
  const on=E.filter(function(r){return r.m.on;});
  if(live.length&&!live.some(function(r){return r.m.on;}))return{kind:'off',title:T('h_off'),text:''};
  const gap=on.filter(function(r){return r.m.target-r.m.cur>0.4;}).sort(function(a,b){return(b.m.target-b.m.cur)-(a.m.target-a.m.cur);})[0];
  if(gap){
    const q=M&&M.rooms.find(function(r){return r.entity===gap.entity;}),d=gap.m.target-gap.m.cur;
    return q&&q.share>=90?{kind:'low',title:T('h_low',{r:gap.name}),text:T('x_low',{d:f1(d)})}:{kind:'warm',title:T('h_warm',{r:gap.name}),text:T('x_warm',{c:f1(gap.m.cur),g:f1(gap.m.target)})};
  }
  return{kind:'ok',title:T('h_ok'),text:M&&M.heater?T('x_run',{d:rocHcDur(lang,rocHdLen(M.runs)/60000)||'0 min'}):''};
}
// a line of at most n points: the mean of each slot (an EMA sensor writes every half a minute)
function rocHdThin(pts,from,to,n){
  if(pts.length<=n)return pts;
  const w=(to-from)/n,o=[];let k=-1,s=0,c=0;
  pts.forEach(function(p){const i=Math.min(n-1,Math.floor((p[0]-from)/w));if(i!==k){if(c)o.push([from+(k+0.5)*w,s/c]);k=i;s=0;c=0;}s+=p[1];c++;});
  if(c)o.push([to,pts[pts.length-1][1]]);
  return o;
}
function rocHdRange(M){
  let lo=Infinity,hi=-Infinity;M.rooms.forEach(function(r){if(r.role==='evaluated')r.pts.forEach(function(p){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);});});
  if(!isFinite(lo))return null;
  lo=Math.floor((lo-0.1)*2)/2;hi=Math.ceil((hi+0.1)*2)/2;if(hi-lo<1.5){hi=lo+1.5;}
  return{lo:lo,hi:hi,step:hi-lo>4?2:(hi-lo>2?1:0.5)};
}
const ROC_HD_PAD={l:40,r:10,t:12,b:26,strip:22,sg:30};
function rocHdSvg(lang,M,w,h){
  const P=ROC_HD_PAD,R=rocHdRange(M);if(!R||!(w>120))return'';
  const y1=h-P.b-(M.heater?P.strip+P.sg:0),X=function(t){return P.l+(t-M.from)/(M.to-M.from)*(w-P.l-P.r);},Y=function(v){return P.t+(R.hi-v)/(R.hi-R.lo)*(y1-P.t);},f=function(v){return v.toFixed(1);},E=rocHcEsc;
  const box=function(l,c,o){return l.map(function(p){return'<rect x="'+f(X(p[0]))+'" y="'+P.t+'" width="'+f(Math.max(1,X(p[1])-X(p[0])))+'" height="'+f(h-P.b-P.t)+'" fill="'+c+'"'+(o?' fill-opacity="'+o+'"':'')+'/>';}).join('');};
  let s=box(M.pauses,'#2a303b')+box(M.faults,'#d03b3b','.24');
  for(let v=R.lo;v<=R.hi+1e-9;v+=R.step)s+='<line x1="'+P.l+'" x2="'+(w-P.r)+'" y1="'+f(Y(v))+'" y2="'+f(Y(v))+'" stroke="#343b47"/><text x="'+(P.l-7)+'" y="'+f(Y(v)+4)+'" text-anchor="end">'+E(rocHcFmt(lang,v,1))+'°</text>';
  let k=0;M.rooms.forEach(function(r){
    if(r.role!=='evaluated'||!r.pts.length)return;
    const L=rocHdThin(r.pts,M.from,M.to,240),c=ROC_HD_COLORS[k++%ROC_HD_COLORS.length];
    s+='<path d="'+L.map(function(p,i){return(i?'L':'M')+f(X(p[0]))+' '+f(Y(p[1]));}).join('')+'" fill="none" stroke="'+c+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
  });
  if(M.heater){
    const y=h-P.b-P.strip,bar=function(l,c){return l.map(function(p){return'<rect x="'+f(X(p[0])+0.5)+'" y="'+y+'" width="'+f(Math.max(1.5,X(p[1])-X(p[0])-1))+'" height="'+P.strip+'" rx="3" fill="'+c+'"/>';}).join('');};
    s+='<text x="'+(P.l+2)+'" y="'+(y-8)+'" class="k">'+E(rocHdT(lang,'heater'))+'</text>'+bar(M.runs,'#f2b169')+bar(M.faults,'#e5484d');
    const F=M.faults.slice().sort(function(a,b){return(b[1]-b[0])-(a[1]-a[0]);})[0];
    if(F&&X(F[1])-X(F[0])>54)s+='<text x="'+f((X(F[0])+X(F[1]))/2)+'" y="'+(y-8)+'" text-anchor="middle" class="f">'+E(rocHdT(lang,'fault'))+'</text>';
  }
  const st=w<480?6:(w<720?4:3),d=new Date(M.from);d.setMinutes(0,0,0);
  for(let i=0;i<=ROC_HD_H+1;i++){const t=d.getTime()+i*3600000,q=new Date(t);if(t<M.from||t>M.to||q.getHours()%st)continue;const x=X(t);if(x<P.l+8||x>w-18)continue;s+='<text x="'+f(x)+'" y="'+(h-7)+'" text-anchor="middle">'+E(q.toLocaleTimeString(lang,rocTO({hour:'numeric',minute:'2-digit'})))+'</text>';}
  return'<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" aria-label="'+E(rocHdT(lang,'aria'))+'">'+s+'<line data-hd-x y1="'+P.t+'" y2="'+(h-P.b)+'" stroke="#eef1f5" stroke-opacity=".55" visibility="hidden"/></svg>';
}
// Reads the day (at most every 10 minutes while the panel is open).
function rocHdLoad(card){
  const hass=card._hass,D=card._hd;
  if(!hass||typeof hass.callWS!=='function'||(D&&(D.busy||(D.at&&Date.now()-D.at<ROC_HD_TTL)&&D.c===card._config)))return;
  const C=rocHdCfg(hass,card._config);if(!C.rooms.length)return;
  const now=Date.now(),from=now-ROC_HD_H*3600000,N=card._hd={busy:true,at:now,c:card._config,m:D&&D.m||null};
  const rooms=rocStRoomsNow(hass,C),noT=rooms.filter(function(r){return!r.emaId&&r.role!=='excluded';}).map(function(r){return r.entity;});
  // a thermostat without its own smoothed-temperature sensor: its attributes
  const att=noT.length?Promise.resolve(hass.callWS({type:'history/history_during_period',start_time:new Date(from).toISOString(),end_time:new Date(now).toISOString(),entity_ids:noT,minimal_response:false,no_attributes:false,significant_changes_only:false})).catch(function(){return{};}):Promise.resolve({});
  Promise.all([rocStHist(hass,Object.assign({},C,{outdoor:'',flow:''}),rooms.map(function(r){return Object.assign({},r,{sfId:'',flowmeter:''});}),from,now),att]).then(function(res){
    const H=res[0]||{},A=res[1]||{};
    const boiler=C.boiler?rocStRows(H[C.boiler],false):[],relay=C.relay?rocStRows(H[C.relay],false):[];
    N.m=rocHdModel({now:now,from:from,cfg:C,blocked:C.blocked?rocStRows(H[C.blocked.entity],false):[],boiler:boiler,relay:relay,
      outages:boiler.length?rocHgOutages(boiler,relay,H['#idle'],Math.max(from,boiler[0][0]),now):[],
      rooms:rooms.filter(function(r){return r.role!=='excluded';}).map(function(r){
        let ema=r.emaId?rocStRows(H[r.emaId],true):[],last=null;
        if(!ema.length&&Array.isArray(A[r.entity]))ema=A[r.entity].map(function(x){last=x.a||x.attributes||last;const t=x.lu!=null?x.lu*1000:Date.parse(x.last_updated||'');return[t,rocHcNum(last&&last.current_temperature)];}).filter(function(p){return isFinite(p[0])&&isFinite(p[1]);});
        return{entity:r.entity,name:r.name,role:r.role,ema:ema,power:rocStRows(H[r.power],true)};
      })});
    N.busy=false;if(card._hp)rocHpUpdate(card);
  }).catch(function(e){N.busy=false;N.err=true;if(card._hp)rocHpUpdate(card);console.warn('[room-overlay-card] heating day:',e);});
}
// the legend and the picture into the panel; drawn again only when the data or the size changed
function rocHdPaint(card){
  const P=card._hp,D=card._hd;if(!P)return;
  const box=P.el.querySelector('[data-hd]');if(!box)return;
  const lang=P.lang,M=D&&D.m,pic=box.querySelector('[data-hd-pic]'),w=Math.floor(pic.clientWidth),h=Math.floor(pic.clientHeight);
  const key=[M?M.to:(D&&D.busy?'b':'n'),w,h].join();if(P.hdKey===key)return;P.hdKey=key;
  const sv=M?rocHdSvg(lang,M,w,h):'';
  if(!sv){pic.innerHTML='<p>'+rocHcEsc(rocHdT(lang,D&&D.busy?'loading':'none'))+'</p>';box.querySelector('[data-hd-lg]').innerHTML='';return;}
  let k=0;
  box.querySelector('[data-hd-lg]').innerHTML=M.rooms.filter(function(r){return r.role==='evaluated'&&r.pts.length;}).map(function(r){return'<span><i style="background:'+ROC_HD_COLORS[k++%ROC_HD_COLORS.length]+'"></i>'+rocHcEsc(r.name)+'</span>';}).join('')
    +(M.pauses.length?'<span><i class="z"></i>'+rocHcEsc(rocHdT(lang,'pause'))+'</span>':'');
  pic.innerHTML=sv+'<div class="hd-tip" data-hd-tip hidden></div>';
}
// a finger or the pointer over the picture: the time and the temperatures there
function rocHdPoint(card,e){
  const P=card._hp,M=card._hd&&card._hd.m,pic=P&&P.el.querySelector('[data-hd-pic]'),tip=pic&&pic.querySelector('[data-hd-tip]'),ln=pic&&pic.querySelector('[data-hd-x]');if(!tip||!ln||!M)return;
  const r=pic.getBoundingClientRect(),w=r.width,x=e.clientX-r.left,p=ROC_HD_PAD;
  if(e.type==='pointerleave'||x<p.l||x>w-p.r){tip.hidden=true;ln.setAttribute('visibility','hidden');return;}
  const t=M.from+(x-p.l)/(w-p.l-p.r)*(M.to-M.from),inn=function(l){return l.some(function(q){return t>=q[0]&&t<q[1];});},lang=P.lang;
  ln.setAttribute('x1',x);ln.setAttribute('x2',x);ln.setAttribute('visibility','visible');
  tip.innerHTML='<b>'+rocHcEsc(new Date(t).toLocaleTimeString(lang,rocTO({hour:'numeric',minute:'2-digit'})))+'</b>'
    +M.rooms.filter(function(q){return q.role==='evaluated'&&q.pts.length;}).map(function(q){return'<span>'+rocHcEsc(q.name)+' <b>'+rocHcEsc(rocHcFmt(lang,rocStAt(q.pts,t),1))+'°</b></span>';}).join('')
    +(M.heater?'<span>'+rocHcEsc(rocHdT(lang,'heater'))+' <b>'+rocHcEsc(inn(M.faults)?rocHgT(lang,'b_fault'):rocHpT(lang,inn(M.runs)?'b_on':'b_off'))+'</b></span>':'');
  tip.hidden=false;const tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(w-tw,x>w/2?x-tw-12:x+12))+'px';
}
const ROC_HD_CSS='.roc-hp{container-type:inline-size;max-height:94%;gap:0;padding:16px 18px 18px;background:var(--roc-panel,#0f1217);}.roc-hp .hp-g{display:grid;gap:14px;}.roc-hp h3{font-size:22px!important;line-height:1.25;}.hp-hd{align-items:flex-start!important;margin-bottom:12px;}.hp-hd>div{flex:1;min-width:0;}.hp-hd p{margin:4px 0 0;font-size:15px;line-height:1.45;color:#c3cad3;}.hp-hd p:empty{display:none;}.hp-x{flex:none;background:rgba(255,255,255,.08)!important;width:46px!important;height:46px!important;}'
  +'.hp-side{display:contents;}.roc-hp .roc-hg{margin-bottom:14px;}.hp-g .hp-rooms{order:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;}.hd-c{order:2;background:rgba(255,255,255,.045);border-radius:14px;padding:14px 14px 8px;min-width:0;}.hp-g .hp-facts{order:3;}.hp-g .hp-bt{order:4;}.hp-g .hp-modew{order:5;}'
  +'.hd-hd{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 18px;font-size:15px;}.hd-hd>b{font-weight:600;}.hd-lg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14px;color:#c3cad3;}.hd-lg span{display:inline-flex;align-items:center;gap:7px;}.hd-lg i{width:18px;height:3px;border-radius:2px;}.hd-lg i.z{width:14px;height:14px;border-radius:3px;background:#2a303b;}'
  +'.hd-p{position:relative;height:250px;margin-top:8px;touch-action:pan-y;}.hd-p svg{display:block;}.hd-p p{margin:0;padding-top:40px;text-align:center;color:#aab2bd;}.hd-p text{font-size:13px;fill:#aab2bd;}.hd-p text.k{font-size:14px;fill:#c3cad3;}.hd-p text.f{font-size:14px;font-weight:600;fill:#ffb4b4;}.hd-tip{position:absolute;top:6px;background:#232832;border-radius:10px;padding:8px 12px;display:flex;flex-direction:column;gap:2px;font-size:14px;color:#c3cad3;pointer-events:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.4);}.hd-tip[hidden]{display:none;}.hd-tip b{color:#eef1f5;font-weight:600;}'
  +'.hp-g .hp-room{flex-direction:row;align-items:center;justify-content:space-between;gap:12px;border:0;border-radius:14px;background:rgba(255,255,255,.045);padding:12px 16px;min-height:68px;}.hp-room .l{min-width:0;display:flex;flex-direction:column;gap:3px;}.hp-room .r{flex:none;text-align:right;}.hp-g .hp-room .n{font-size:17px;color:inherit;}.hp-g .hp-room .s{font-size:14px;line-height:1.35;color:#aab2bd;display:block;}.hp-g .hp-room.heat .s{color:#f2b169;}.hp-g .hp-room.warn .s{color:#ffb4b4;}.hp-g .hp-room .t{display:block;font-size:26px;line-height:1.1;}.hp-g .hp-room .g{font-size:14px;color:#aab2bd;}'
  +'.hp-bt{display:flex;gap:10px;}.hp-bt button{flex:1 1 0;min-height:52px;border:0;border-radius:14px;background:rgba(255,255,255,.08);color:inherit;font:inherit;font-size:15px;font-weight:600;line-height:1.3;cursor:pointer;padding:6px 8px;}.hp-bt button[aria-expanded=true]{background:rgba(255,255,255,.16);}.hp-bt small{display:block;font-size:13px;font-weight:400;color:#c3cad3;}.hp-bt b{display:inline-block;min-width:20px;margin-left:7px;border-radius:10px;background:#f5b041;color:#1c1f24;font-size:12px;line-height:20px;}.hp-bt small.st-raise,.hp-bt small.st-short,.hp-bt small.st-edge{color:#ffb35c;}.hp-bt small.st-lower,.hp-bt small.st-hold{color:#8fd9a6;}'
  +'.hp-modew[hidden]{display:none;}.hp-modew .hp-modes button{min-height:48px;font-size:15px;}'
  +'@container (min-width:820px){.roc-hp .hp-g{grid-template-columns:minmax(0,1fr) minmax(300px,372px);gap:18px;}.hp-side{display:flex;flex-direction:column;gap:12px;min-width:0;}.hd-c{order:0;display:flex;flex-direction:column;padding:18px 18px 10px;}.hp-side{order:1;}.hd-p{flex:1 1 auto;height:auto;min-height:var(--hd-h,320px);}.hp-g .hp-rooms{grid-template-columns:1fr;}.roc-hp h3{font-size:27px!important;}.hp-hd p{font-size:16px;}.hp-g .hp-room{min-height:84px;}.hp-g .hp-room .t{font-size:28px;}}';
// ----- Pictures of the numbers in the status rows (v8.8.0) ---------------------------------------
// overview.status.rows[].chart: true — the right half of the row shows what its words leave out:
//   hot_water  the temperature over the last 24 hours, and when it was being heated
//   tariff     today from 0 to 24: low, high, now
//   appliances how far a programme is (entities[].progress) and when it ends
//   vacuums    docked: the two rooms that wait longest for cleaning; at work: what is left of each vacuum's queue
//   entity     a number over the last 24 hours
// In the overview's left column in landscape and in the panel "the state of the home"; a phone's own overview has
// no room for it. In both places a row with a `picture` shows it too. The history is read once for all rows and
// kept for five minutes; the drawing is plain markup, written only when it changed.
const ROC_SC_TTL=300000,ROC_SC_DAY=86400000,ROC_SC_GOOD='#7fcf9a',ROC_SC_TYPES=['entity','hot_water','tariff','appliances','vacuums'];
const ROC_SC_STR={
  en:{ago:'24 h ago',now:'now',done:'done at {t}',donefrom:'done at {t} or later',min:'min',d0:'today',d1:'yesterday',dn:'{n} days',never:'never',allnew:'Everything cleaned today',dock:'Docked',vac:'Vacuums',cl:'Cleaning: {n}',till:'until {t}',hist:'Last 24 hours: {a} to {b}',day:'High tariff today: {l}'},
  cs:{ago:'před 24 h',now:'teď',done:'hotovo v {t}',donefrom:'hotovo nejdřív v {t}',min:'min',d0:'dnes',d1:'včera',dn:'{n} dny',dn5:'{n} dní',never:'nikdy',allnew:'Všude uklizeno dnes',dock:'V doku',vac:'Vysavače',cl:'Uklízí {n}',till:'do {t}',hist:'Posledních 24 hodin: {a} až {b}',day:'Vysoký tarif dnes: {l}'}
};
function rocScT(lang,k,v){const t=ROC_SC_STR[lang]||ROC_SC_STR.en;if(v&&v.n>4&&t[k+'5'])k+='5';let s=t[k]!=null?t[k]:ROC_SC_STR.en[k];if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return rocCsAt(lang,s);}
// Czech says "ve 2:30" and "ve 14:37", but "v 5:00" (pure)
function rocCsAt(lang,s){return lang==='cs'?String(s).replace(/(^|\s)v (?=(?:[234]|1[234]|2[0-3]):\d)/g,'$1ve '):s;}
function rocScOn(r){return!!r&&r.chart===true&&ROC_SC_TYPES.indexOf(r.type)>=0;}
// ----- the history ---------------------------------------------------------------------------------
// what a row reads from the past: [[entity, attribute or '']] (pure)
function rocScNeeds(r,X){
  const S=X.hass.states;
  if(r.type==='hot_water'){const id=r.entity||X.house.water;return id&&S[id]?[[id,S[id].attributes&&S[id].attributes.current_temperature!=null?'current_temperature':'']].concat(r.active_entity?[[r.active_entity,'']]:[]):[];}
  if(r.type==='tariff'){const id=r.entity||(X.house.tariff&&X.house.tariff.entity);return id&&!rocScSchedule(S[r.schedule])?[[id,'']]:[];}
  if(r.type==='entity')return r.entity&&S[r.entity]&&isFinite(rocHcNum(S[r.entity].state))?[[r.entity,'']]:[];
  return[];
}
function rocScHist(card,id,attr){const h=card._scH&&card._scH[id+' '+attr];return h?h.rows:null;}
// Reads what the shown rows need and do not have; one call for states, one for attributes.
function rocScLoad(card,rows,X){
  const hass=card._hass;if(!hass||typeof hass.callWS!=='function')return;
  const H=card._scH=card._scH||{},now=Date.now(),miss=[];
  rows.forEach(function(r){rocScNeeds(r,X).forEach(function(n){const k=n[0]+' '+n[1],h=H[k];if(!h||now-h.at>ROC_SC_TTL){H[k]={at:now,rows:h?h.rows:null};miss.push(n);}});});
  if(!miss.length)return;
  const from=now-ROC_SC_DAY-60000,get=function(l,at){
    if(!l.length)return;
    let p;try{p=Promise.resolve(hass.callWS({type:'history/history_during_period',start_time:new Date(from).toISOString(),end_time:new Date(now).toISOString(),entity_ids:l.map(function(n){return n[0];}),minimal_response:!at,no_attributes:!at,significant_changes_only:false}));}catch(e){p=Promise.reject(e);}
    p.then(function(res){
      l.forEach(function(n){
        const raw=res&&Array.isArray(res[n[0]])?res[n[0]]:[];let last=null;
        H[n[0]+' '+n[1]].rows=raw.map(function(x){last=x.a||x.attributes||last;const t=x.lu!=null?x.lu*1000:(x.lc!=null?x.lc*1000:Date.parse(x.last_updated||x.last_changed||''));return[t,at?rocHcNum(last&&last[n[1]]):(x.s!=null?x.s:x.state)];}).filter(function(q){return isFinite(q[0]);});
      });
      if(card.isConnected&&card._hass)rocScAgain(card);
    }).catch(function(e){console.warn('[room-overlay-card] status charts:',e);});
  };
  get(miss.filter(function(n){return!n[1];}),false);get(miss.filter(function(n){return!!n[1];}),true);
}
function rocScAgain(card){rocOvStatusPaint(card);if(card._sectionOpen===ROC_NS)rocNsPaint(card);}
// "now" moves without a change of any entity: once a minute, while a chart is on the page
function rocScTick(card){
  if(card._scTm)return;
  card._scTm=setTimeout(function(){card._scTm=0;if(!card.isConnected||!card._hass)return;if(document.visibilityState==='hidden'){rocScTick(card);return;}rocScAgain(card);},60000);
}
function rocScStop(card){clearTimeout(card._scTm);card._scTm=0;}
// ----- the drawings (pure): → {h, text?, title?} or null ---------------------------------------------
// numbers over a day as a line, with the spans in which something ran behind it; min: the smallest range drawn
function rocScLine(lang,rows,from,to,spans,min,color,fmt){
  const T=(rows||[]).map(function(p){return[p[0],rocHcNum(p[1])];}).filter(function(p){return isFinite(p[1]);});if(!T.length)return null;
  let pts=T.filter(function(p){return p[0]>=from&&p[0]<=to;}),v0=NaN;T.forEach(function(p){if(p[0]<from)v0=p[1];});
  if(isFinite(v0))pts.unshift([from,v0]);if(!pts.length)return null;
  pts.push([to,pts[pts.length-1][1]]);pts=rocHdThin(pts,from,to,120);
  let lo=Infinity,hi=-Infinity;pts.forEach(function(p){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);});
  const a=lo,b=hi,m=Math.max(0,(min-(hi-lo))/2);lo-=m;hi+=m;
  const f=function(v){return Math.round(v*100)/100;},x=function(t){return f((t-from)/(to-from)*100);},y=function(v){return f(3+(hi-v)/(hi-lo||1)*25);};
  const d='M'+pts.map(function(p){return x(p[0])+' '+y(p[1]);}).join('L');
  return'<svg class="ln" viewBox="0 0 100 31" preserveAspectRatio="none" role="img" aria-label="'+rocHcEsc(rocScT(lang,'hist',{a:fmt(a),b:fmt(b)}))+'">'
    +(spans||[]).map(function(s){return'<rect x="'+x(s[0])+'" y="0" width="'+f(Math.max(.6,(s[1]-s[0])/(to-from)*100))+'" height="31" fill="var(--roc-active-c)" opacity=".17"/>';}).join('')
    +'<path d="'+d+'L100 31L'+x(pts[0][0])+' 31Z" fill="'+color+'" opacity=".14"/><path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>'
    +'<span class="l" style="left:0">'+rocHcEsc(rocScT(lang,'ago'))+'</span><span class="l" style="right:0">'+rocHcEsc(rocScT(lang,'now'))+'</span>';
}
// an entity with today's switching times in an attribute: [{tariff, start: 'HH:MM', end: 'HH:MM'}] → [[from, to, high]] in minutes, or null (pure)
function rocScSchedule(st){
  const a=st&&st.attributes;if(!a)return null;
  const mm=function(v){const m=/^(\d{1,2}):(\d{2})/.exec(String(v));return m?+m[1]*60+ +m[2]:NaN;};
  for(const k of ['periods_today'].concat(Object.keys(a))){
    const l=a[k];if(!Array.isArray(l)||!l.length||!l[0]||typeof l[0]!=='object'||l[0].start==null||l[0].end==null||l[0].tariff==null)continue;
    const o=l.map(function(p){const s=mm(p.start);let e=mm(p.end);if(e<=s)e=1440;return[s,e,!/^(nt|low|t2|off.?peak|cheap)$/i.test(String(p.tariff).trim())];}).filter(function(p){return isFinite(p[0])&&isFinite(p[1]);});
    if(o.length)return o;
  }
  return null;
}
// today without a schedule: what the recorder saw, now, and the next change when it is known (pure)
function rocScToday(rows,high,cur,next,now){
  const d=new Date(now);d.setHours(0,0,0,0);const t0=d.getTime(),m=function(t){return(t-t0)/60000;},o=[],n=m(now);
  const R=(rows||[]).filter(function(p){return p[1]!=='unavailable'&&p[1]!=='unknown';});
  R.forEach(function(p,i){const a=Math.max(0,m(p[0])),b=Math.min(n,i+1<R.length?m(R[i+1][0]):n);if(b>a)o.push([a,b,String(p[1])===high]);});
  const e=next>now?Math.min(1440,m(next)):n;if(e>n)o.push([n,e,cur]);
  return o;
}
function rocScDayBar(lang,segs,now){
  if(!segs||!segs.length)return null;
  const d=new Date(now),n=d.getHours()*60+d.getMinutes(),pc=function(v){return Math.round(v/14.4*100)/100+'%';},hm=function(v){return Math.floor(v/60)+':'+('0'+Math.round(v%60)).slice(-2);};
  return'<span class="bar" style="background:rgba(255,255,255,.1)" role="img" aria-label="'+rocHcEsc(rocScT(lang,'day',{l:segs.filter(function(s){return s[2];}).map(function(s){return hm(s[0])+'–'+hm(s[1]);}).join(', ')||'—'}))+'">'
    +segs.map(function(s){return'<i style="left:'+pc(s[0])+';width:'+pc(s[1]-s[0])+';background:'+(s[2]?'var(--roc-alert-c)':ROC_SC_GOOD+';opacity:.62')+'"></i>';}).join('')+'</span><span class="now" style="left:'+pc(n)+'"></span>'
    +[0,6,12,18,24].map(function(h){return'<span class="l'+(h&&h<24?' c':'')+'" style="'+(h===24?'right:0':'left:'+pc(h*60))+'">'+h+'</span>';}).join('');
}
// when a programme ends, in ms: the time left counts from the moment it was said (pure)
function rocScEnd(st,now){
  if(!st||st.state==='unavailable'||st.state==='unknown')return NaN;
  const t=Date.parse(st.last_updated||st.last_changed||''),at=/^\d{4}-/.test(String(st.state))||!isFinite(t)||t>now?now:t,m=rocO2Left(st,at);
  return isFinite(m)&&m>0?at+m*60000:NaN;
}
function rocScAppl(r,X){
  const S=X.hass.states,L=X.lang,E=rocHcEsc;
  const run=rocOvRunning(r,S).slice(0,2).map(function(e){
    const p=e.progress?rocHcNum(S[e.progress]&&S[e.progress].state):NaN,t=rocScEnd(S[e.remaining],X.now);
    return{n:e.name||String((S[e.entity].attributes&&S[e.entity].attributes.friendly_name)||e.entity),p:isFinite(p)?Math.max(0,Math.min(100,p)):NaN,t:isFinite(t)?rocO2Time(L,new Date(Math.round(t/60000)*60000)):''};
  }).filter(function(q){return isFinite(q.p)||q.t;});
  if(!run.length)return null;
  const bar=function(p){return'<i style="left:0;width:'+Math.max(2,Math.round(p))+'%;background:var(--roc-active-c);border-radius:5px"></i>';};
  if(run.length===1&&isFinite(run[0].p))return{h:'<span class="bar">'+bar(run[0].p)+'</span><span class="l" style="left:0"><b>'+Math.round(run[0].p)+' %</b></span>'+(run[0].t?'<span class="l" style="right:0">'+E(rocScT(L,'done',{t:run[0].t})).replace(E(run[0].t),'<b>'+E(run[0].t)+'</b>')+'</span>':'')};
  if(run.length===1)return null; // only the end: the words say it
  return{h:'<span class="two">'+run.map(function(q){return'<em>'+E(q.n)+'</em><u>'+(isFinite(q.p)?'<i style="width:'+Math.max(2,Math.round(q.p))+'%;background:var(--roc-active-c)"></i>':'')+'</u><q>'+E(q.t||Math.round(q.p)+' %')+'</q>';}).join('')+'</span>'};
}
// the shortest beginnings (whole words) that tell the names apart: S6 Kitchen, S7 MaxV → S6, S7 (pure)
function rocScShort(names){
  return names.map(function(n){const w=String(n).split(/\s+/);for(let k=1;k<=w.length;k++){const s=w.slice(0,k).join(' ');if(names.filter(function(x){return x===s||String(x).indexOf(s+' ')===0;}).length<2)return s;}return String(n);});
}
// AnyVac's job: what is left of every vacuum's queue, in minutes, and how much of it is done (pure)
function rocScJob(job,S,now){
  const Q=job&&job.queues&&typeof job.queues==='object'?job.queues:{},ids=Object.keys(Q).filter(function(v){return Q[v]&&Array.isArray(Q[v].items)&&Q[v].items.length;}).slice(0,4);
  const nm=rocScShort(ids.map(function(v){return rocVacName(S,v);}));
  return ids.map(function(v,i){
    let all=0,done=0,end=0,open=0;
    Q[v].items.forEach(function(it){
      if(!it||it.type==='wait'||it.state==='blocked')return;
      const e=Math.max(1,rocHcNum(it.est_min)||1),o=it.state!=='done';all+=e;done+=e*(o?Math.max(0,Math.min(100,rocHcNum(it.pct)||0))/100:1);
      if(o){open++;const t=Date.parse(it.finish_at||'');if(isFinite(t))end=Math.max(end,t);}
    });
    return{n:nm[i],done:open===0,min:end>0?Math.max(1,Math.ceil((end-now)/60000)):NaN,p:all>0?Math.round(done/all*100):0};
  });
}
// the rooms that wait longest: a room is as clean as its older pass — vacuumed or mopped (pure) → [{n, d}] oldest first, d in days
function rocScRooms(rooms,name,now){
  const day=function(t){const d=new Date(t);d.setHours(12,0,0,0);return d.getTime();};
  return(rooms||[]).map(function(x){
    const t=[x.last_dry,x.last_wet].map(function(v){return Date.parse(v||'');}).filter(isFinite),l=t.length?Math.min.apply(null,t):Date.parse(x.last_cleaned||'');
    return isFinite(l)?{n:name(x),t:l,d:Math.max(0,Math.round((day(now)-day(l))/ROC_SC_DAY))}:null;
  }).filter(Boolean).sort(function(a,b){return a.t-b.t;});
}
function rocScVac(r,X){
  const S=X.hass.states,L=X.lang,T=function(k,v){return rocScT(L,k,v);},E=rocHcEsc;if(Array.isArray(r.entities)&&r.entities.length)return null; // vacuums of his own choice: no AnyVac
  const job=rocAvJob(S,X.avs);
  if(job){
    const V=rocScJob(job,S,X.now);if(!V.length)return null;
    const t=Date.parse(job.finish_at||''),at=isFinite(t)?rocO2Time(L,new Date(Math.round(t/60000)*60000)):'',run=V.filter(function(v){return!v.done;});
    return{text:at?rocCap(T(job.open_wait?'donefrom':'done',{t:at})):null,tiny:{title:T('cl',{n:run.length===1?run[0].n:run.length||V.length}),text:at?T('till',{t:at}):'',both:true},
      h:'<span class="vac">'+V.map(function(v){return'<span><span class="n">'+E(v.n)+'<em>'+(v.done?'✓':(isFinite(v.min)?v.min+'<span class="w"> '+E(T('min'))+'</span><span class="nw">′</span>':'—'))+'</em></span><u><i style="width:'+(v.done?100:Math.max(3,v.p))+'%;background:'+(v.done?ROC_SC_GOOD:'var(--roc-active-c)')+'"></i></u></span>';}).join('')+'</span>'};
  }
  if(X.avs.some(function(id){const a=S[id]&&S[id].attributes;return a&&(a.in_cleaning||a.vacuum_error||(a.dock_status&&a.dock_status.dock_error));}))return null;
  const src=X.avs.map(function(id){return S[id]&&S[id].attributes;}).find(function(a){return a&&Array.isArray(a.rooms)&&a.rooms.some(function(x){return x&&(x.last_dry||x.last_wet||x.last_cleaned);});});if(!src)return null;
  const plan=rocFpPlanRooms(X.cAll,X.def).filter(function(p){return p.cfg.anyvac_room;});
  const R=rocScRooms(src.rooms,function(x){const p=plan.find(function(q){return String(q.cfg.anyvac_room)===String(x.home_room_id||'');});return String(p&&p.name||x.name||'');},X.now);
  if(!R.length)return null;
  const tiny={title:T('vac'),text:T('dock'),both:true};
  if(R[0].d===0)return{h:'',text:T('allnew'),tiny:tiny};
  const ov=rocHcNum(r.overdue_days),lim=isFinite(ov)&&ov>0?ov:7,mx=Math.max(lim,R[0].d);
  return{tiny:tiny,h:'<span class="two">'+R.filter(function(q){return q.d>0;}).slice(0,2).map(function(q){return'<em>'+E(q.n)+'</em><u><i style="width:'+Math.max(6,Math.round(q.d/mx*100))+'%;background:'+(q.d>=lim?'var(--roc-active-c)':ROC_SC_GOOD)+'"></i></u><q>'+E(q.d===1?T('d1'):T('dn',{n:q.d}))+'</q>';}).join('')+'</span>'};
}
// one row's chart now; hist(id, attribute) → rows or null
function rocScRow(r,X,hist){
  const S=X.hass.states,L=X.lang,now=X.now,from=now-ROC_SC_DAY;
  if(r.type==='hot_water'){
    const n=rocScNeeds(r,X)[0];if(!n)return null;
    const s=S[n[0]],cur=rocHcNum(n[1]?s.attributes[n[1]]:s.state),a=r.active_entity?rocHdSpans(hist(r.active_entity,''),from,now,function(v){return v==='on'||v==='heating';}):[];
    const rows=hist(n[0],n[1]);if(!rows)return null;
    const h=rocScLine(L,isFinite(cur)?rows.concat([[now,cur]]):rows,from,now,a,6,'#6cb8ff',function(v){return rocO2Deg(L,v,0);});return h?{h:h}:null;
  }
  if(r.type==='tariff'){
    let g=rocScSchedule(S[r.schedule]);
    if(!g){
      const id=r.entity||(X.house.tariff&&X.house.tariff.entity),s=S[id];if(!s)return null;
      const hs=String(r.high_state!=null?r.high_state:(X.house.tariff?X.house.tariff.high:'on')),hi=String(s.state)===hs,nx=S[hi?r.high_ends:r.low_ends],rows=hist(id,'');if(!rows)return null;
      g=rocScToday(rows,hs,hi,nx?Date.parse(nx.state):NaN,now);
    }
    const h=rocScDayBar(L,g,now);return h?{h:h}:null;
  }
  if(r.type==='appliances')return rocScAppl(r,X);
  if(r.type==='vacuums')return rocScVac(r,X);
  const s=S[r.entity],v=s?rocHcNum(s.state):NaN,rows=hist(r.entity,'');if(!isFinite(v)||!rows)return null;
  const pct=s.attributes&&s.attributes.unit_of_measurement==='%',h=rocScLine(L,rows.concat([[now,v]]),from,now,[],pct?10:Math.max(1,Math.abs(v)*.05),'#6cb8ff',function(q){return rocHcFmt(L,q,1);});
  return h?{h:h}:null;
}
// ----- on the page -----------------------------------------------------------------------------------
// The row's words and its chart. A row that is too narrow for both says it shorter (`tiny`, else `short`).
function rocScFill(card,v,m,X){
  let c=null;
  if(v.c){
    try{c=rocScRow(v.r,X,function(id,a){return rocScHist(card,id,a);});}catch(e){console.warn('[room-overlay-card] status chart:',e);}
    if(c&&c.text&&v.r.text==null)m=Object.assign({},m,{text:c.text});if(c&&c.tiny)m=Object.assign({},m,{tiny:c.tiny});
    const h=c&&c.h||'';rocHtml(v.c,h);if(v.c.hidden!==!h){v.c.hidden=!h;v.fk='';}
  }
  if(!v.c&&!v.pic)return rocOvStFill(v,m);
  const w=v.el.clientWidth,k=[m.title,m.text,m.color,w].join('\u0001');if(k===v.fk)return;v.fk=k;v.key='';
  rocOvStFill(v,m);
  const t=!v.r.name&&v.r.text==null&&(m.tiny||m.short);
  if(!t||!(w>0))return;
  let a=v.b.scrollWidth>v.b.clientWidth+1,b=v.s.scrollWidth>v.s.clientWidth+1;if(!a&&!b)return;
  if(t.both)a=b=true; // the two lines belong together
  v.key='';rocOvStFill(v,Object.assign({},m,{title:a&&t.title||m.title,text:b&&t.text||m.text}));
}
// what a row element has beside its words; called once a render
function rocScWire(v){
  v.c=v.el&&v.el.querySelector('.ch')||null;v.pic=!!(v.el&&v.el.classList.contains('wp'));v.fk='';
}
// The column is too low for the forecast: the picture's row gives way first.
function rocScRoom(card){
  const sr=card.shadowRoot,L=sr&&sr.querySelector('.roc-ov-left .roc-ovs'),w=sr&&sr.querySelector('.roc-ov-left>.roc-ovx');
  if(!L||!w||card._profile==='portrait'||!L.querySelector('.wp'))return;
  L.classList.remove('low');if(w.querySelector('.x-fc')&&w.clientHeight>0&&w.clientHeight<=152)L.classList.add('low');
}
// The panel's pictures live only while it is open.
function rocScPanel(card,open){
  const sr=card.shadowRoot,M=card._nvMinis||[];
  clearTimeout(card._nvMinT);
  const drop=function(){M.forEach(function(m){if(card._nvRo)card._nvRo.unobserve(m.thumb);m.el.remove();});if(card._nvMinis===M)card._nvMinis=[];};
  if(!open){if(M.length)card._nvMinT=setTimeout(drop,320);return;} // after it has slid away
  drop();card._nvMinis=[];
  rocNsPaint(card);
  const c=rocNsCfg(card._config,true);if(!c||!sr)return;
  c.rows.forEach(function(r,i){
    const host=sr.querySelector('[data-nvs-pic="'+i+'"]'),ri=rocOvPicRoom(card._config,r);if(!host||ri<0)return;
    const tc=card._config.rooms[ri].overview_tile,m=card._mountMini(host,ri,Math.max(160,Math.ceil((host.clientWidth||0)/40)*40));
    if(m){m.thumb=host;m.focus=rocOvFocus(tc&&tc.focus);m.auto=true;card._nvMinis.push(m);}
  });
  if(window.ResizeObserver&&card._nvMinis.length){
    const L=card._nvMinis;if(card._nvRo)card._nvRo.disconnect();
    card._nvRo=new ResizeObserver(function(E){E.forEach(function(en){L.forEach(function(m){if(m.thumb===en.target||m.el===en.target)card._ovFit(m);});});});
    L.forEach(function(m){card._nvRo.observe(m.thumb);card._nvRo.observe(m.el);});
  }
}
const ROC_SC_CSS=".roc-ovs{container-type:inline-size;}.roc-ovs-r .ch{flex:0 0 49%;height:44px;position:relative;pointer-events:none;container-type:inline-size;font-size:11.5px;line-height:1;color:var(--roc-text-2-c);font-variant-numeric:tabular-nums;}.roc-ovs-r .ch[hidden]{display:none;}"
  +".ch .ln{position:absolute;left:0;right:0;top:0;width:100%;height:31px;overflow:visible;}.ch .l{position:absolute;bottom:0;white-space:nowrap;}.ch .l.c{transform:translateX(-50%);}.roc-ovs-r .ch .l b{font-size:inherit;line-height:1;color:var(--roc-text-c);}"
  +".ch .bar{position:absolute;left:0;right:0;top:12px;height:9px;border-radius:5px;background:rgba(255,255,255,.1);overflow:hidden;}.ch .bar i{position:absolute;top:0;bottom:0;}.ch .now{position:absolute;top:7px;height:19px;width:2px;margin-left:-1px;border-radius:1px;background:var(--roc-text-c);box-shadow:0 0 0 2px #14171b;}"
  +".ch em,.ch q{font-style:normal;quotes:none;}.ch u{display:block;text-decoration:none;height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden;}.ch u i{display:block;height:100%;border-radius:3px;}"
  +".ch .two{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,auto) minmax(24px,1fr) auto;gap:9px;align-items:center;align-content:center;font-size:12.5px;line-height:1.1;}.ch .two em{color:var(--roc-text-c);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.ch .two q{text-align:right;white-space:nowrap;}"
  +".ch .vac{display:flex;gap:9px;height:100%;align-items:center;}.ch .vac>span{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:6px;}.ch .vac .n{display:flex;justify-content:space-between;gap:4px;white-space:nowrap;}.ch .vac em{color:var(--roc-text-c);}.ch .nw{display:none;}@container (max-width:190px){.ch .vac .w{display:none;}.ch .vac .nw{display:inline;}}"
  // a very narrow column has no room for it
  +"@container (max-width:235px){.roc-ovs-r .ch{display:none;}}"
  // the row with a picture: in landscape, and in the panel on a phone
  +".roc-ov:not(.roc-ov-pm) .roc-ov-left .roc-ovs-r.wp,[data-section-panel='"+ROC_NS+"'] .roc-ovs-r.wp{overflow:hidden;min-height:clamp(78px,24cqw,112px);}.roc-ov:not(.roc-ov-pm) .roc-ov-left .roc-ovs-r.wp .s,[data-section-panel='"+ROC_NS+"'] .roc-ovs-r.wp .s{margin-right:50%;}"
  +".roc-ovs.low .roc-ovs-r.wp{min-height:58px!important;}@container (max-width:360px){.roc-ovs .roc-ovs-r{padding-left:12px;padding-right:12px;gap:11px;}.roc-ov:not(.roc-ov-pm) .roc-ov-left .roc-ovs-r.wp .s,[data-section-panel='"+ROC_NS+"'] .roc-ovs-r.wp .s{margin-right:54%;}}";
// ----- Value formatting (v6.16.0) ---------------------------------------------
// One formatter for every place that prints an entity value: labels, nav
// thumbnail chips and cockpit tiles. Before v6.16.0 each did its own
// parseFloat()+suffix, which printed an ISO timestamp as "2026", "12:30" as
// "12", glued the unit onto "unavailable" ("unavailable°") and showed raw
// machine states ("off", "inactive") instead of what HA itself shows.
//
// Rules, in order:
//  1. format: raw → the exact pre-v6.16.0 output (escape hatch).
//  2. unavailable / unknown → `unavailable_text` (default "—"), no prefix/suffix.
//  3. A strictly numeric value with explicit `decimals:` or `suffix:`/`unit:`
//     → the old numeric path (decimals, else rounded to an integer, + suffix),
//     but with the decimal separator of the user's HA number format.
//  4. Anything else → hass.formatEntityState() (translation, device-class
//     wording such as door on → "Open", unit and the entity's own display
//     precision), or formatEntityAttributeValue() for an attribute. Falls back
//     to the raw value on HA versions without those helpers.
const ROC_NUM_RE=/^\s*[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?\s*$/;
function rocIsNum(v){return typeof v==='number'?isFinite(v):(typeof v==='string'&&ROC_NUM_RE.test(v));}
function rocNumLocale(hass){
  const l=hass&&hass.locale;const nf=l&&l.number_format;
  const lang=(l&&l.language)||(hass&&hass.language)||undefined;
  switch(nf){
    case'comma_decimal':return'en-US';
    case'decimal_comma':return'de';
    case'space_comma':return'fr';
    case'system':return undefined;
    case'none':return null;
    default:return lang;
  }
}
// One Intl.NumberFormat per (locale, decimals) — 7.0.1: building one for every value was a third
// of the card's whole update (every nav chip is formatted on every state change).
const ROC_NF_CACHE=new Map();
function rocFmtNum(hass,n,dec){
  const loc=rocNumLocale(hass);
  if(loc!==null&&typeof Intl!=='undefined'&&Intl.NumberFormat){
    try{
      const k=(loc===undefined?'':loc)+'|'+(dec===undefined?'':dec);
      let f=ROC_NF_CACHE.get(k);
      if(!f){
        const o={useGrouping:false};
        if(dec!==undefined){o.minimumFractionDigits=dec;o.maximumFractionDigits=dec;}
        else o.maximumFractionDigits=20;
        f=new Intl.NumberFormat(loc,o);ROC_NF_CACHE.set(k,f);
      }
      return f.format(n);
    }catch(_){}
  }
  return dec!==undefined?n.toFixed(dec):String(n);
}
function rocLegacyFmt(raw,o){ // the pre-v6.16.0 label/chip output, byte for byte
  const nv=parseFloat(raw);
  return!isNaN(nv)?(o.decimals!==undefined?nv.toFixed(o.decimals):String(Math.round(nv))):String(raw??'');
}
function rocFmtState(hass,st,o){
  o=o||{};
  if(!st)return'';
  const hasAttr=o.attribute!==undefined&&o.attribute!==null;
  const raw=hasAttr?(st.attributes||{})[o.attribute]:st.state;
  const pre=o.prefix||'';
  let sfx=o.suffix!==undefined?o.suffix:(o.unit!==undefined?o.unit:'');
  if(sfx==='auto')sfx=st.attributes&&st.attributes.unit_of_measurement?' '+st.attributes.unit_of_measurement:'';
  if(o.format==='raw')return pre+rocLegacyFmt(raw,o)+(sfx||'');
  if(!hasAttr&&(raw==='unavailable'||raw==='unknown'||raw===undefined||raw===null))
    return o.unavailable_text!==undefined?String(o.unavailable_text):'—';
  const explicit=o.decimals!==undefined||(o.suffix!==undefined&&o.suffix!=='')||(o.unit!==undefined&&o.unit!=='');
  if(rocIsNum(raw)&&explicit){
    const n=Number(raw);
    const txt=o.decimals!==undefined?rocFmtNum(hass,n,o.decimals):rocFmtNum(hass,Math.round(n),0);
    return pre+txt+(sfx||'');
  }
  try{
    if(hasAttr){
      if(hass&&typeof hass.formatEntityAttributeValue==='function')return pre+String(hass.formatEntityAttributeValue(st,o.attribute));
    }else if(hass&&typeof hass.formatEntityState==='function')return pre+String(hass.formatEntityState(st));
  }catch(_){}
  if(rocIsNum(raw))return pre+rocFmtNum(hass,Number(raw))+(sfx||'');
  return pre+String(raw??'');
}
// Numeric reading of a state for colour gradients — strict, so "2026-10-01"
// or "12:30" never pick a colour stop.
function rocNumVal(v){return rocIsNum(v)?Number(v):NaN;}

// A state as written in a config, as the string Home Assistant reports. A YAML-mode dashboard
// reads an unquoted `on` / `off` as a boolean (YAML 1.1), which never equalled the state "on".
// A boolean therefore matches "on" / "off" — and still "true" / "false", which is what a boolean
// ATTRIBUTE reads as (`attribute: is_volume_muted, state: true` has always worked).
function rocStEq(v,sv){return typeof v==='boolean'?(sv===(v?'on':'off')||sv===String(v)):sv===String(v);}
function evalCond(c,s){
  // a list of conditions: all of them must hold (7.0.1 — the reference always allowed the list
  // form; evaluated as one condition it matched no entity and the element stayed hidden)
  if(Array.isArray(c)){for(const x of c){if(x&&!evalCond(x,s))return false;}return true;}
  if(!c||typeof c!=='object')return true;
  const e=s[c.entity];if(!e)return false;
  const sv=c.attribute!==undefined?String(e.attributes[c.attribute]??''): e.state,nv=parseFloat(sv);let r=true;
  if(c.state!==undefined)r=Array.isArray(c.state)?c.state.some(function(x){return rocStEq(x,sv);}):rocStEq(c.state,sv); // v6.16.0: list form, like state_not and HA's own conditions
  else if(c.state_not!==undefined)r=Array.isArray(c.state_not)?!c.state_not.some(function(x){return rocStEq(x,sv);}):!rocStEq(c.state_not,sv);
  else if(c.operator!==undefined&&c.value!==undefined){
    const cv=typeof c.value==='number'?c.value:parseFloat(String(c.value));
    if(isNaN(nv)||isNaN(cv))r=false;
    else switch(c.operator){case'<':r=nv<cv;break;case'>':r=nv>cv;break;case'<=':r=nv<=cv;break;case'>=':r=nv>=cv;break;case'==':r=nv===cv;break;case'!=':r=nv!==cv;break;default:r=false;}
  }
  // Home Assistant's numeric_state form (7.0.0-beta.4): above / below, either or both. Before, a
  // condition written that way matched no test at all and was therefore always true.
  else if(c.above!=null||c.below!=null){
    const ab=c.above!=null?parseFloat(c.above):NaN,be=c.below!=null?parseFloat(c.below):NaN;
    if(isNaN(nv))r=false;
    else{if(c.above!=null&&!(nv>ab))r=false;if(c.below!=null&&!(nv<be))r=false;}
  }
  if(r&&c.and)r=evalCond(c.and,s);
  if(!r&&c.or)r=evalCond(c.or,s);
  return r;
}

// Is an element visible by its conditions? `visible` and `visible_conditions` are the same key
// under two names (the second used to work on labels, gauges and blinds only); each takes one
// condition or a list. Anything that is not a condition (unset, a boolean) does not hide.
function rocVisOk(it,s){
  const v=it.visible_conditions!==undefined?it.visible_conditions:it.visible;
  return(v&&typeof v==='object')?evalCond(v,s):true;
}
function rocHasVis(it){return it.visible!==undefined||it.visible_conditions!==undefined;}
// The `animation` a badge, a label and (7.0.5) an icon share: `blink`, or `pulse` — a glow in
// `animation_color` when one is given, else a fade. Inline CSS for the element's own style.
function rocAnimCss(o){
  if(!o||o.animation==='blink')return o?'animation:roc-blink 1s step-end infinite;':'';
  if(o.animation!=='pulse')return'';
  return o.animation_color?'--roc-ac:'+o.animation_color+';animation:roc-glow 2s ease-in-out infinite;':'animation:roc-pulse 2s ease-in-out infinite;';
}

// Conditional-value resolvers. Every one of these accepts EITHER the full
// [{condition,value},…] list OR a bare scalar shorthand (`label: Kitchen`,
// `icon_color: red`, `opacity: 0.5`, `filter: blur(2px)`) — the scalar form is
// the obvious thing to write and the GUI editor's free-form YAML boxes let you
// write it, so it must never throw. Before v5.9.14 a scalar reached
// `conds.find(...)` (strings iterate char-by-char, then die; numbers die on
// `for…of`) and the TypeError escaped `set hass` → the card rendered once and
// then never updated again. Guard lives HERE, in the resolvers, so every
// present and future call site is covered.
function resolveVal(conds,states,fallback){
  if(!Array.isArray(conds))return conds===undefined?fallback:conds;
  for(const cv of conds){if(!cv||cv.condition===undefined)continue;if(evalCond(cv.condition,states))return cv.value;}
  const d=conds.find(cv=>cv&&cv.condition===undefined);return d!==undefined?d.value:fallback;
}

function resolveFilter(conds,states){
  if(!Array.isArray(conds))return conds==null?'none':conds;
  for(const fc of conds){if(!fc||fc.condition===undefined)continue;if(evalCond(fc.condition,states))return rocFcFilter(fc,states);}
  return rocFcFilter(conds.find(fc=>fc&&fc.condition===undefined),states);
}

function resolveFilterInverted(conds,states){
  if(!Array.isArray(conds))return conds==null?'none':conds;
  // Find the condition that currently matches
  let curIdx=-1;
  for(let i=0;i<conds.length;i++){const fc=conds[i];if(!fc||fc.condition===undefined)continue;if(evalCond(fc.condition,states)){curIdx=i;break;}}
  // A condition matches → show the default (fallback) filter
  if(curIdx!==-1)return rocFcFilter(conds.find(fc=>fc&&fc.condition===undefined),states);
  // The default is active → show the first conditional filter
  return rocFcFilter(conds.find(fc=>fc&&fc.condition!==undefined),states);
}

function parseCssColor(c){let m=c.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);if(m)return[parseInt(m[1]),parseInt(m[2]),parseInt(m[3])];m=c.match(/^#([0-9a-f]{6})$/i);if(m)return[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)];m=c.match(/^#([0-9a-f]{3})$/i);if(m)return[parseInt(m[1][0]+m[1][0],16),parseInt(m[1][1]+m[1][1],16),parseInt(m[1][2]+m[1][2],16)];return null;}

// ----- Light-controls lux ring ------------------------------------------------
// A material-slider-card strip whose border colour tracks a lux sensor: a smooth
// gradient interpolated in HSL between two anchor colours (dark = low lux,
// bright = high lux). HSL interpolation makes a blue->amber ramp travel through
// vivid hues (like the hand-written card_mod template it replaces), not a muddy
// RGB midpoint.
function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0;const l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>0.5?d/(2-mx-mn):d/(mx+mn);switch(mx){case r:h=(g-b)/d+(g<b?6:0);break;case g:h=(b-r)/d+2;break;default:h=(r-g)/d+4;}h*=60;}return[h,s*100,l*100];}
function toHslParts(c){if(c==null)return null;const m=String(c).match(/hsla?\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%/);if(m)return[parseFloat(m[1]),parseFloat(m[2]),parseFloat(m[3])];const rgb=parseCssColor(String(c));return rgb?rgbToHsl(rgb[0],rgb[1],rgb[2]):null;}
const LC_DEF_LOW='#261a66',LC_DEF_HIGH='#f4c025',LC_DEF_BG='#000000';
function lcBorderColor(lux,lc){
  const max=Number(lc&&lc.lux_max)||50;
  const t=Math.max(0,Math.min(1,(Number(lux)||0)/(max||1)));
  const lo=toHslParts((lc&&lc.color_low)||LC_DEF_LOW)||[250,60,25];
  const hi=toHslParts((lc&&lc.color_high)||LC_DEF_HIGH)||[45,90,55];
  const h=lo[0]+(hi[0]-lo[0])*t,s=lo[1]+(hi[1]-lo[1])*t,l=lo[2]+(hi[2]-lo[2])*t;
  return'hsl('+(Math.round(h*10)/10)+','+(Math.round(s*10)/10)+'%,'+(Math.round(l*10)/10)+'%)';
}
function lcSliderCss(bgOff,col){
  return ':host{'+(bgOff?'--bsc-background:'+bgOff+' !important;':'')+'--bsc-border-radius:999px !important;'+(col?'--bsc-border-color:'+col+' !important;':'')+'width:100% !important;}'
    +'#container{border-radius:999px !important;width:100% !important;transition:border-color 0.6s ease-in-out !important;}';
}
// material-slider-card only controls `light` (brightness) and `cover`. On/off
// domains (switch, input_boolean, fan, script…) can't drive a brightness slider,
// so those entities render as an on/off toggle pill that shares the lux ring.
function lcUsesSlider(ent){return String(ent||'').split('.')[0]==='light';}
// ---- Native light pills (light_controls.style: native, v6.17.0) -------------
// A built-in pill per entity — icon, name and brightness, with the fill showing
// the brightness in the light's own colour — instead of mounting the external
// material-slider-card. Same height (`height:`) and the same lux ring, so the
// strip takes exactly the space it took before. Tap toggles, a horizontal drag
// dims (lights that support brightness), a long press opens more-info.
function lcIsDimmable(st){
  if(!st||String(st.entity_id||'').split('.')[0]!=='light')return false;
  const m=st.attributes&&st.attributes.supported_color_modes;
  if(Array.isArray(m)&&m.length)return!(m.length===1&&m[0]==='onoff');
  return true; // older integrations without supported_color_modes — assume dimmable
}
function lcLightRgb(st){
  const a=(st&&st.attributes)||{};
  if(Array.isArray(a.rgb_color)&&a.rgb_color.length===3)return a.rgb_color;
  if(a.color_temp_kelvin)return kelvinToRgb(a.color_temp_kelvin);
  return[255,179,92]; // warm default (= --roc-active)
}
// Fill colour: the light's own colour, more transparent for near-white light so
// white text on the pill stays readable (the old strip put yellow text on white).
function lcFillCss(rgb){
  const lum=(0.299*rgb[0]+0.587*rgb[1]+0.114*rgb[2])/255;
  return'rgba('+rgb[0]+','+rgb[1]+','+rgb[2]+','+(lum>0.8?0.32:0.55)+')';
}
function lcPillPct(st){
  if(!st||st.state!=='on')return 0;
  const b=st.attributes&&st.attributes.brightness;
  return typeof b==='number'?Math.max(1,Math.round(b/255*100)):100;
}
// Build a CSS linear-gradient that samples the SAME HSL ramp as the border ring,
// so the editor preview matches what the sliders actually show.
function lcGradientCss(low,high){
  const lc={color_low:low||LC_DEF_LOW,color_high:high||LC_DEF_HIGH,lux_max:100};
  const stops=[];
  for(let i=0;i<=10;i++){const t=i/10;stops.push(lcBorderColor(t*100,lc)+' '+Math.round(t*100)+'%');}
  return 'linear-gradient(90deg,'+stops.join(',')+')';
}
function lcResolveHeight(h,tier){
  if(h&&typeof h==='object'&&!Array.isArray(h))h=tVal(h,tier);
  if(h==null||h==='')return 20;
  if(typeof h==='number')return h;
  const m=String(h).trim().match(/^([\d.]+)\s*(px|vh|vw|%)?$/i);
  if(!m)return 20;
  const n=parseFloat(m[1]),u=(m[2]||'px').toLowerCase();
  if(u==='px')return n;
  const w=(typeof window!=='undefined'&&window)||{};
  if(u==='vh'||u==='%')return Math.round((w.innerHeight||800)*n/100);
  if(u==='vw')return Math.round((w.innerWidth||1280)*n/100);
  return n;
}
function lcNormEnts(lc){return(lc&&Array.isArray(lc.entities)?lc.entities:[]).map(function(e){return typeof e==='string'?{entity:e}:(e||{});}).filter(function(e){return e&&e.entity;});}

function lerpFilterGradient(stops,pct,presorted){
  if(!stops||!stops.length)return 'none';
  const ss=presorted?stops:stops.slice().sort((a,b)=>a.value-b.value);
  if(pct<=ss[0].value)return ss[0].filter||'none';
  if(pct>=ss[ss.length-1].value)return ss[ss.length-1].filter||'none';
  let lo=ss[0],hi=ss[ss.length-1];
  for(let i=0;i<ss.length-1;i++){if(pct>=ss[i].value&&pct<=ss[i+1].value){lo=ss[i];hi=ss[i+1];break;}}
  const t=(pct-lo.value)/(hi.value-lo.value);
  const loF=parseFilterStr(lo.filter||'none'),hiF=parseFilterStr(hi.filter||'none');
  const res={};
  FILTER_PROPS.forEach(function(p){res[p.key]=loF[p.key]+t*(hiF[p.key]-loF[p.key]);});
  return buildFilterStr(res);
}

// brightness_model → CSS filter. Returns null when the model is absent/incomplete
// (caller falls back to filter_conditions), 'none' when no source matches.
function bmFilter(bm,s,presortedFg){
  if(!bm||!bm.source?.length||!bm.filter_gradient?.length)return null;
  let pct=null;
  for(const src of bm.source){
    if(src.condition&&!evalCond(src.condition,s))continue;
    const ent=s[src.entity];if(!ent)continue;
    const rv=src.attribute!==undefined?parseFloat(ent.attributes[src.attribute]):parseFloat(ent.state);
    if(isNaN(rv))continue;
    const mn=src.min_input??0,mx=src.max_input??100;
    pct=Math.max(0,Math.min(100,(rv-mn)/(mx-mn)*100));
    break;
  }
  return pct!==null?lerpFilterGradient(presortedFg||bm.filter_gradient,pct,!!presortedFg):'none';
}

function resolveSize(raw,cardW){if(!raw)return null;const s=String(raw);return s.endsWith('%')?Math.round(cardW*parseFloat(s)/100)+'px':s;}
// Every key tApply() might pull a per-profile override from.
const ROC_TIER_KEYS=ROC_PROFILES.concat(ROC_LEGACY_TIERS);
// Does any item (or any of its per-profile overrides) size itself in % — i.e.
// does resolveSize actually need the card width? Reading offsetWidth is a
// forced layout, so _update()/_applyResizeStyles() skip it when this is false.
// Deliberately conservative: a non-string value counts as "yes". A false
// positive costs one reflow; a false negative would break sizing.
function rocNeedsPctWidth(items,key){
  for(const it of(items||[])){
    if(!it)continue;
    const probe=function(v){return v===undefined?false:(typeof v==='string'?v.trim().endsWith('%'):v!=null);};
    if(probe(it[key]))return true;
    for(const p of ROC_TIER_KEYS){const o=it[p];if(o&&typeof o==='object'&&probe(o[key]))return true;}
  }
  return false;
}

// ---- Live mini-room nav (nav.live: full / custom, Phase 2) ----------------
// Builds the stripped/scoped config for ONE persistent mini <room-overlay-card>
// instance living inside a nav thumbnail. Pure function (no `this`) — smoke-
// testable directly, no jsdom needed. The caller (mount step, §6) creates the
// element, calls setConfig(result), then pins el._roomIdx = ri — the target
// room is NOT baked into the returned config itself, matching how
// _renderNeighbourPreview/_mountPreview already pin _roomIdx after setConfig
// rather than pre-selecting a room. See NAV_LIVE_FULL_PLAN.md §5.
//
// Three nav.live tiers (agreed 2026-08-05, see plan §13): '' (static image +
// filter, today's baseline) | 'composite' (existing CSS image-layer stack,
// v3.1.0) | 'full' (real live instances, EVERYTHING unconditional, no
// per-element config) | 'custom' (same mechanism as 'full' — reuses this
// entire function and the mount/scale/lifecycle machinery around it — but
// keeps only gauges/labels/icons/badges/blinds/elements that opt in via
// `nav_mini:true`, and weather only when `weather_nav_mini:true`; opt-in
// default confirmed 2026-08-05). Both 'full' and 'custom' share every strip
// rule below; 'custom' just adds one more filtering pass on top.
function rocBuildMiniConfig(cAll,ri){
  const gcfg=rocClone(cAll);
  gcfg._roc_mini=true;
  gcfg._roc_preview=true;                        // suppress Save button etc. (shared w/ editor preview)
  gcfg._roc_mini_templates=!!(cAll.nav&&cAll.nav.mini&&cAll.nav.mini.templates); // preserved separately — nav gets wiped below
  gcfg.follow_mode='manual';                      // a mini always shows its OWN room, never presence-follows
  gcfg.test_mode=false;
  gcfg.nav={style:'none'};                        // recursion guard — a mini never mounts its own nav strip
  delete gcfg.url_sync;                           // must never touch the page URL
  delete gcfg.zoom;delete gcfg.parallax;
  // Always off, in EVERY live tier (full and the future custom alike) —
  // this is page furniture around the image, not "how the room looks", so
  // it's orthogonal to the full/custom fidelity choice: cards_above/
  // cards_below/light_controls mirrors _renderNeighbourPreview's existing
  // recipe; blind control: blocks (interactive) the same idea. `elements`
  // (embedded HA cards) is intentionally NOT in this always-off list — in
  // 'full' they're part of "everything"; a specific inappropriate one (e.g.
  // a heavy custom card) is excluded via 'custom' mode instead, per-item,
  // once that's built.
  const isCustom=!!(cAll.nav&&cAll.nav.live==='custom');
  // weather_nav_mini is a scalar toggle, not a per-item array flag like the
  // others below — it can live at top-level OR be overridden per-room (same
  // ROOM_KEYS fallback pattern as weather_overlay itself), so unlike the
  // array filters (which just check each item wherever it happens to live),
  // this needs the ONE effective value for the SPECIFIC target room (ri):
  // that room's own value if it set one, else the top-level default.
  const _wxRoom=Array.isArray(gcfg.rooms)?gcfg.rooms[ri]:null;
  const _wxOptIn=!!((_wxRoom&&_wxRoom.weather_nav_mini!==undefined)?_wxRoom.weather_nav_mini:gcfg.weather_nav_mini);
  const stripAlways=function(o){
    if(!o)return;
    delete o.cards_above;delete o.cards_below;delete o.light_controls;
    if(Array.isArray(o.blinds))o.blinds.forEach(function(b){if(b)delete b.control;});
    // Per-item nav_mini filtering (v6.15.0: applies in BOTH live tiers, with
    // opposite defaults). 'custom' tier is opt-in — "show nothing except what
    // I explicitly chose" — so only nav_mini:true survives. 'full' tier is
    // opt-out — "show everything" is the whole point of 'full' — so
    // everything survives except an item explicitly marked nav_mini:false;
    // that lets one cluttering element (e.g. a room's own launcher icons)
    // be hidden from its OWN room's live mini without giving up 'full' for
    // every other element/room.
    ['gauges','labels','icons','badges','blinds','elements'].forEach(function(k){
      if(Array.isArray(o[k]))o[k]=o[k].filter(function(it){
        return it&&(isCustom?it.nav_mini===true:it.nav_mini!==false);
      });
    });
    if(isCustom&&!_wxOptIn)delete o.weather_overlay;
  };
  stripAlways(gcfg);
  if(Array.isArray(gcfg.rooms))gcfg.rooms.forEach(stripAlways);
  // camera_refresh — clamp >= 30s for a persistent mini (room-scoped key;
  // resolved the same way _startCamera already falls back top-level -> 10).
  const _room=Array.isArray(gcfg.rooms)?gcfg.rooms[ri]:null;
  // 8.6.0: a floor plan page with a picture of its own (base_image, overlays…) shows that picture
  if(_room&&_room.floorplan&&!_room.overview&&_room.base_image)delete _room.floorplan;
  if(_room&&_room.base_camera)_room.camera_refresh=Math.max(30,Number(_room.camera_refresh??gcfg.camera_refresh??10)||10);
  return gcfg;
}

// Roleta top-offset calibration: many motors keep a deliberate safety margin
// at their own fully-OPEN limit (never meant to be recalibrated away), so the
// blind never actually retracts all the way — a sliver of material always
// stays visible. The fully-CLOSED limit, by contrast, is normally accurate.
// top_offset (%) is the real/visual coverage that corresponds to fully open;
// fully closed always stays 100 (never corrected). Applied to the gauge's
// already min/max-normalized 0–100 fill % (0=open,1=closed — see caller),
// NOT the raw entity value, so this works regardless of which raw direction
// (min/max) the blind's own motor reports. Linear remap between those two
// known points. Applied ONLY to the visual overlay (blindToGaugeConfig/gauge
// fill) — the cover-control widget intentionally keeps showing/sending raw
// motor % (see ROADMAP.md 🅿️ day_night blind model — top_offset does NOT
// control that gauge type's striped-background phase; see the parked note).
function rocApplyTopOffset(pct100,offset){
  const o=Math.max(0,Math.min(95,Number(offset)||0));
  if(!o)return pct100;
  return o+pct100*(100-o)/100;
}

// day_night phase engine. The striped look comes from TWO identical gradient
// layers: one pinned at background-position 0 (the "back" fabric), one scrolled
// by this function's result (the "front" fabric). What makes the blind read as
// see-through (layers aligned) or blackout (layers half a period apart) is their
// RELATIVE offset, and on a real zebra blind that offset changes continuously as
// the fabric travels — the fabric is one continuous loop running over the tube,
// so raising/lowering re-aligns the sheer and solid bands against each other.
//
//   raw    0..1 position BEFORE top_offset (0 = fully open, 1 = fully closed).
//          Deliberately NOT the top_offset-corrected pct: an un-retracted reserve
//          changes how much of the window is COVERED, not where the fabric's own
//          printed pattern sits, so driving the phase from pct shifts the entire
//          phase curve sideways by the reserve (the pre-6.1.0 bug).
//   start  phase in periods at fully open (0 = layers aligned / see-through).
//   turns  how many times the overlap sweeps aligned -> blackout -> aligned across
//          the full travel. NOT derivable from slat_count — it depends on tube
//          diameter, fabric thickness and band pitch, so it has to be measured.
//          Defaults to slat_count/2, which is what v6.0.0 and earlier hard-coded.
//   snap   nudge `turns` so fully closed lands exactly on anti-phase (full
//          blackout). Replaces the old `pct>=1` special case, which forced that
//          same anti-phase but as a visible jump inside the last percent.
// Returns the offset in PERIODS; the caller multiplies by the period in px.
function rocDayNightShift(raw,start,turns,snap){
  const r=Math.max(0,Math.min(1,Number(raw)||0));
  const a=Number(start)||0;
  let b=Number(turns);
  if(!isFinite(b))b=0;
  if(snap){b=Math.round(a+b-0.5)+0.5-a;while(b<0)b+=1;}
  return a+b*r;
}

function blindToGaugeConfig(b){
  const type=b.blind_type||'roller';
  const sw=b.slat_width??7,sg=b.slat_gap??sw;
  const sc=b.slat_color||'rgba(0,0,0,0.9)';
  const z=b.z_index??6;
  const base={id:'__bl_'+b.id,entity:b.entity,min:b.min??0,max:b.max??100,
    top:b.top,left:b.left,width:b.width,height:b.height,z_index:z,
    orientation:'top',background:b.background||'transparent',border_radius:b.border_radius||'0'};
  if(b.attribute!==undefined)base.attribute=b.attribute;
  else if(/^cover\./.test(String(b.entity||''))){
    // 7.0.0-beta.4: a cover without `attribute` drew nothing (its state open/closed is no number).
    // It reads current_position in Home Assistant's direction (100 = open) — the editors' default
    // pair min 0 / max 100 counts as unset here — and falls back to open / closed for a cover
    // that reports no position.
    base.attribute='current_position';base._cover=true;
    const dflt=(b.min==null||b.min===0)&&(b.max==null||b.max===100);
    if(dflt){base.min=100;base.max=0;}
  }
  if(b.top_offset!==undefined)base.top_offset=b.top_offset;
  if(b.transition!==undefined)base.transition=b.transition;
  if(b.visible!==undefined)base.visible=b.visible;
  if(b.visible_conditions!==undefined)base.visible_conditions=b.visible_conditions;
  if(b.visible_template!==undefined)base.visible_template=b.visible_template;
  // 7.0.5: a blind in a group hid with nothing, its fade / slide and its actions were dropped here
  ['group','fade','slide','tap_action','hold_action','double_tap_action','hold_delay'].forEach(function(k){if(b[k]!==undefined)base[k]=b[k];});
  if(type==='roller'){
    return[Object.assign({},base,{color:sc})];
  }else if(type==='day_night'){
    const scount=b.slat_count??6;
    const dn=Object.assign({},base,{_dayNight:true,background:'transparent',_slat_count:scount,_slat_color:sc});
    // Phase calibration (see rocDayNightShift) — day_night only.
    if(b.shift_start!==undefined)dn.shift_start=b.shift_start;
    if(b.shift_turns!==undefined)dn.shift_turns=b.shift_turns;
    if(b.shift_snap!==undefined)dn.shift_snap=b.shift_snap;
    if(b.shift_legacy!==undefined)dn.shift_legacy=b.shift_legacy;
    return[dn];
  }else if(type==='venetian'){
    const gc=b.gap_color||'rgba(180,160,140,0.35)';
    const grad='repeating-linear-gradient(to bottom,'+sc+' 0px,'+sc+' '+sw+'px,'+gc+' '+sw+'px,'+gc+' '+(sw+sg)+'px)';
    return[Object.assign({},base,{color:grad})];
  }
  return[Object.assign({},base,{color:sc})];
}
// ---- Cover control (roleta) ------------------------------------------------
const CC_COLORS={red:'#f44336',pink:'#e91e63',purple:'#926bc7','deep-purple':'#674fa1',indigo:'#4e5cb5',blue:'#2196f3','light-blue':'#03a9f4',cyan:'#00bcd4',teal:'#009688',green:'#4caf50','light-green':'#8bc34a',lime:'#cddc39',yellow:'#ffeb3b',amber:'#ffc107',orange:'#ff9800','deep-orange':'#ff5722',brown:'#795548',grey:'#9e9e9e',gray:'#9e9e9e','blue-grey':'#607d8b','blue-gray':'#607d8b',black:'#000000',white:'#ffffff'};
function ccColor(x){if(!x)return'';const k=String(x).trim().toLowerCase();return CC_COLORS[k]||x;}
function coverControlNorm(b,profile){
  if(!b||!b.control||!b.entity)return null;
  const ctl=(b.control===true)?{}:b.control;
  // placement accepts a per-profile object {portrait,landscape} → off|float|dock
  const _plRaw=tVal(ctl.placement,profile);
  const _dispRaw=tVal(ctl.display,profile); // legacy v3.3.0 key
  if(_plRaw==='off'||_plRaw===false||_dispRaw==='off'||_dispRaw===false)return null;
  let placement=_plRaw||({popover:'float',float:'float',dock:'dock'})[_dispRaw]||'float';
  if(placement!=='dock')placement='float';
  const presets=(Array.isArray(ctl.presets)?ctl.presets:[]).map(function(pp){
    return{position:Math.max(0,Math.min(100,Math.round(Number(pp.position)||0))),icon:pp.icon||'',color:pp.color||'',name:pp.name||''};
  });
  // No `side` field: a docked control is flex:1 1 0 and fills its cover grid
  // region, so there is nothing to align. Placement comes from the Layout tab.
  return{id:b.id,entity:b.entity,
    placement:placement,
    top:ctl.top||b.top||'10%',
    left:ctl.left||b.left||'10%',
    height:ctl.height||b.height||'30%',
    width:ctl.width||'52px',
    slider:ctl.slider!==false,
    buttons:Array.isArray(ctl.buttons)?ctl.buttons:['up','stop','down'],
    presets:presets,
    name:ctl.name||b.name||''};
}
function coverCtlHtml(cc,mob,mode){
  const dock=mode==='dock';
  const horiz=!!mob; // float: portrait bottom bar · dock: grid-derived (rocCoverHoriz)
  const base='background:var(--roc-surface-c,rgba(20,22,26,.85));border:1px solid var(--roc-border-c,rgba(255,255,255,.08));color:var(--roc-text-c,#fff);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-sizing:border-box;border-radius:14px;'; // v6.17.0: design tokens (same dimensions)
  let pos;
  // Permanently visible member of the cover grid region. Vertical dock (side
  // column): fill the column (flex:1 1 0). Horizontal dock (a bar in an `auto`
  // row, typically under the photo on a phone): size to the buttons — with
  // flex-basis 0 the bar collapsed to its padding inside the auto row and the
  // 30-34px buttons overflowed it, so the region clipped their top/bottom and
  // the bar's own outline ran through the middle of them (v6.17.1).
  if(dock)pos='position:relative;'+(horiz?'flex:0 0 auto;':'flex:1 1 0;')+'min-width:0;min-height:0;padding:'+(horiz?'4px 10px':'8px 5px')+';';
  else if(horiz)pos='display:none;position:absolute;z-index:120;left:6px;right:6px;bottom:6px;height:54px;padding:0 12px;';
  else pos='display:none;position:absolute;z-index:120;top:'+cc.top+';left:'+cc.left+';height:'+cc.height+';width:'+cc.width+';padding:8px 5px;';
  const hasUp=cc.buttons.indexOf('up')>=0,hasDown=cc.buttons.indexOf('down')>=0,hasStop=cc.buttons.indexOf('stop')>=0;
  const rail=cc.slider?'<div class="cc-rail" data-cc-rail><div class="cc-fill" data-cc-fill></div><div class="cc-thumb" data-cc-thumb></div></div>':'';
  // Vertical rail: config order (top→bottom), typically authored open→closed.
  // Horizontal bar: always closed→open left→right, regardless of config order,
  // so a single presets list works for both profiles without contradicting itself.
  const _ccPresets=horiz?cc.presets.slice().sort(function(a,b){return a.position-b.position;}):cc.presets;
  let presets='';
  for(const pp of _ccPresets){
    const col=ccColor(pp.color)||'#fff';
    presets+='<button class="cc-preset" data-cc-preset data-pos="'+pp.position+'" title="'+escA(pp.name||(pp.position+' %'))+'" style="'+escA('--cc-col:'+(col)+';')+'">'
      +(pp.icon?'<ha-icon icon="'+escA(pp.icon)+'"></ha-icon>':'<span class="cc-preset-num">'+pp.position+'</span>')
      +'</button>';
  }
  return '<div class="roc-cc'+(horiz?' cc-h':'')+'" data-cc="'+escA(cc.id)+'" data-cc-mode="'+(dock?'dock':'float')+'" title="'+escA(cc.name||'')+'" style="'+escA(''+base+pos+'')+'">'
    +'<span class="cc-pct" data-cc-pct></span>'
    +(hasUp?'<button class="cc-cap" data-cc-up aria-label="Open"><ha-icon icon="mdi:chevron-up"></ha-icon></button>':'')
    +rail
    +(hasDown?'<button class="cc-cap" data-cc-down aria-label="Close"><ha-icon icon="mdi:chevron-down"></ha-icon></button>':'')
    +'<div class="cc-presets">'+presets+'</div>'
    +(hasStop?'<button class="cc-stop" data-cc-stop aria-label="Stop"><ha-icon icon="mdi:stop"></ha-icon></button>':'')
    +'</div>';
}
const CC_CSS='.roc-cc{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;}.roc-cc.cc-h{flex-direction:row;gap:10px;}.roc-cc .cc-pct{font-size:13px;font-weight:500;font-variant-numeric:tabular-nums;flex:none;min-width:20px;text-align:center;}.roc-cc .cc-cap{display:flex;align-items:center;justify-content:center;width:34px;height:26px;border:none;border-radius:10px;background:rgba(255,255,255,0.08);color:var(--roc-text-c,#fff);cursor:pointer;--mdc-icon-size:20px;padding:0;flex:none;}.roc-cc.cc-h .cc-cap{width:30px;height:34px;}.roc-cc .cc-cap:active{transform:scale(0.92);}.roc-cc .cc-rail{position:relative;background:rgba(255,255,255,0.12);border-radius:6px;cursor:pointer;touch-action:none;flex:1 1 auto;width:10px;min-height:34px;}.roc-cc.cc-h .cc-rail{height:10px;min-width:50px;width:auto;min-height:0;}.roc-cc .cc-fill{position:absolute;background:rgba(242,243,245,0.28);border-radius:6px;left:0;right:0;bottom:0;height:0%;}.roc-cc.cc-h .cc-fill{top:0;bottom:0;left:0;right:auto;width:0%;height:auto;}.roc-cc .cc-thumb{position:absolute;background:var(--roc-text-c,#fff);border-radius:5px;box-shadow:0 1px 4px rgba(0,0,0,0.5);left:50%;bottom:0%;width:22px;height:10px;transform:translate(-50%,50%);}.roc-cc.cc-h .cc-thumb{top:50%;left:0%;bottom:auto;width:10px;height:22px;transform:translate(-50%,-50%);}.roc-cc .cc-presets{display:flex;flex-direction:column;align-items:center;gap:5px;flex:none;}.roc-cc.cc-h .cc-presets{flex-direction:row;}.roc-cc .cc-preset{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border:1px solid rgba(255,255,255,0.06);border-radius:10px;background:rgba(255,255,255,0.04);color:var(--cc-col,#fff);cursor:pointer;--mdc-icon-size:19px;padding:0;flex:none;box-sizing:border-box;}.roc-cc .cc-preset-num{color:var(--cc-col,#fff);font-weight:600;font-size:12px;}.roc-cc .cc-preset.active{background:rgba(255,255,255,0.12);border-color:transparent;box-shadow:inset 0 0 0 2px var(--cc-col,#fff);}.roc-cc .cc-stop{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border:none;border-radius:10px;background:rgba(255,255,255,0.08);color:var(--roc-text-c,#fff);cursor:pointer;--mdc-icon-size:18px;padding:0;flex:none;}.roc-cc .cc-stop.moving{background:rgba(226,75,74,0.28);color:#f6a6a6;animation:roc-glow 1.3s ease-in-out infinite;--roc-ac:rgba(226,75,74,0.6);}';
function lerpColorGradient(stops,val,presorted){if(!stops||!stops.length)return'white';const s=presorted?stops:stops.slice().sort((a,b)=>a.value-b.value);if(val<=s[0].value)return s[0].color;if(val>=s[s.length-1].value)return s[s.length-1].color;for(let i=0;i<s.length-1;i++){if(val>=s[i].value&&val<=s[i+1].value){const t=(val-s[i].value)/(s[i+1].value-s[i].value);const c1=parseCssColor(s[i].color),c2=parseCssColor(s[i+1].color);if(!c1||!c2)return s[i].color;return'rgb('+Math.round(c1[0]+(c2[0]-c1[0])*t)+','+Math.round(c1[1]+(c2[1]-c1[1])*t)+','+Math.round(c1[2]+(c2[2]-c1[2])*t)+')';}}return s[s.length-1].color;}

const BPOS={'bottom-left':'bottom:10px;left:10px','bottom-right':'bottom:10px;right:10px','top-left':'top:10px;left:10px','top-right':'top:10px;right:10px'};

function makeBadgePos(b){
  if(b.position==='custom')return 'top:'+(b.y||'auto')+';left:'+(b.x||'auto')+';';
  return BPOS[b.position||'bottom-left']||BPOS['bottom-left'];
}

let _rocHelpers=null,_rocHelpersP=null;
// Room-switch gate (v6.43.0): while a switch is starting its slide, new embedded cards wait for
// it — HA cards can take a while to construct, and that used to hold the OLD room on screen.
let rocCardGate=null;
function rocGateCards(ms){
  let release;
  const p=new Promise(function(r){release=r;});
  const t=setTimeout(function(){if(rocCardGate===p)rocCardGate=null;release();},ms||600);
  rocCardGate=p;
  return function(){clearTimeout(t);if(rocCardGate===p)rocCardGate=null;release();};
}
function getHelpers(){
  if(_rocHelpers)return Promise.resolve(_rocHelpers);
  if(window.loadCardHelpers){
    if(!_rocHelpersP)_rocHelpersP=window.loadCardHelpers().then(function(h){_rocHelpers=h;return h;}).catch(function(){return null;});
    return _rocHelpersP;
  }
  return Promise.resolve(null);
}
// Embedded cards kept for the rooms that are not on screen (_haTrim)
const ROC_HA_PARK=12;
function makeHACard(cfg,onReady){
  if(!cfg?.type)return null;
  // Container — the real card element is created async via HA card helpers
  // (helpers handle lazy-loaded hui-* cards and render hui-error-card on failure)
  const wrap=document.createElement('div');
  wrap.style.cssText='width:100%;height:100%;display:block;';
  // our own card needs no helpers: it is there with the first frame of the room
  if(cfg.type==='custom:'+ROC_WX_TAG)try{
    const el=document.createElement(ROC_WX_TAG);el.setConfig(cfg);
    el.style.width='100%';el.style.height='100%';wrap.appendChild(el);
    if(onReady)onReady(el);
    return wrap;
  }catch(_){wrap.replaceChildren();} // a wrong configuration: Home Assistant's error card says so
  const build=function(h){
    let el=null;
    if(h&&typeof h.createCardElement==='function'){
      try{el=h.createCardElement(cfg);}catch(e){console.error('[room-overlay-card] createCardElement failed:',cfg.type,e);}
    }
    if(!el){
      // Fallback: direct element creation (pre-2024 behaviour)
      const name=cfg.type.startsWith('custom:')?cfg.type.substring(7):`hui-${cfg.type}-card`;
      try{el=document.createElement(name);}catch(e){console.error('[room-overlay-card] createElement failed:',name,e);return;}
      const apply=function(){if(typeof el.setConfig==='function')try{el.setConfig(cfg);}catch(e){console.error('[room-overlay-card] setConfig failed:',cfg.type,e);}};
      customElements.get(name)?apply():customElements.whenDefined(name).then(apply);
    }
    el.style.width='100%';el.style.height='100%';
    // Home Assistant's contract: a card whose element is not registered yet comes back as an error
    // card that fires ll-rebuild once it is — the host builds it again (as hui-card does).
    el.addEventListener('ll-rebuild',function(ev){ev.stopPropagation();build(h);},{once:true});
    wrap.replaceChildren(el);
    if(onReady)onReady(el);
  };
  (rocCardGate||Promise.resolve()).then(getHelpers).then(build);
  return wrap;
}

class RoomOverlayCard extends HTMLElement{
  constructor(){
    super();this.attachShadow({mode:'open'});
    this._config=null;this._hass=null;this._rendered=false;
    this._baseEl=null;this._ovEls={};this._zoneEls={};
    this._biconEls={};this._blabelEls={};this._cardEls={};this._contEls={};
    this._icoEls={};this._icoIconEls={};
    this._wrapEl=null;this._contentEl=null;this._cardEl=null; // layout refs (see _elWrap/_elContent/_elCard)
    this._layoutQueued=false;this._layoutFitDirty=false;
    this._needsCardWidth=false;this._hasDayNightGauge=false; // geometry-dependency flags, set per render
    this._rafPending=false;this._relevantEntities=null;this._relevantAttrSources=null;this._prevStates={};
    this._io=null;this._ro=null;this._visible=true;this._testFlipped=false;this._lblEls={};this._gaugeEls={};
    this._groupState={};this._grpPanelEls={};
    this._sectionOpen=null;this._secCfgRef=null;this._secCache=[];this._secPanelEls={};this._secBadgeEls={};this._secTileEls={};this._secCardEls={};this._secVisMap={};this._secKeyHandler=null;
    this._selectedTM=null;this._tmKeyHandler=null;
    this._lcEls=[];this._lcCfg=null;this._lcPrevCol=null;this._lcToggles=[];
    this._bcontEls={};this._wxEl=null;this._camTimer=null;
    this._tmplUnsubs=[];this._tmplVals={};this._tmplVis={};this._relTimer=null;this._relNeeded=false;
    this._gdH=null;this._gdV=null;this._tier=null;this._vt=null;this._profile=null;this._profFlipped=false;this._lp=null;this._winHandler=null;this._wrapRo=null;this._bodyRo=null;
    this._scRo=null;this._scrollEl=null;this._rootHPx=0;this._rootHRaw=0;this._rootHT1=null;this._locHandler=null;this._barMo=null;this._pvMo=null;this._lastPinCheck=0;this._pinQueued=false;
    this._roomIdx=0;this._roomCfg=null;this._manualHoldUntil=0;
    this._navThumbEls={};this._navChipEls=[];this._navCardEls=[];this._zoomScale=1;
    this._navMiniEls={};this._navMiniRo=null;
    this._navPos='top';this._wrapTA='';
    this._orientHandler=null;this._roomDragActive=false;
    this._lastRoomDragEnd=0;this._followInit=false;this._navFollowEl=null;
    this._stripCardEls=[];this._imgRatios={};
    this._hlHandler=null;this._sortedLblGrads={};this._sortedBmFg=null;this._radialMeta={};
    this._cfgJson=null;this._renderGen=0;this._navEntities=null;this._navDirty=false;this._fullDirty=false;
    this._navAttrSources=null;this._navBmSorted={};
  }

  static getStubConfig(){return{base_image:ROC_STUB_IMG,layout:{},aspect_ratio:'16/9',border_radius:'12px',filter_conditions:[],overlays:[],zones:[],badges:[],elements:[],icons:[],test_mode:false,labels:[],gauges:[],vacuum_widgets:[]};}

  setConfig(cfg){
    this._rocRaw=cfg; // the exact object HA handed in — the studio finds it in lovelace.config by identity
    cfg=rocNormLists(rocMigrateLayout(cfg));
    const hasRooms=Array.isArray(cfg.rooms)&&cfg.rooms.length;
    // a room needs a picture — or is a page of its own: an overview or a floor plan (7.0.0-beta.4:
    // a card made only of such pages was refused)
    if(!cfg.base_image&&!cfg.base_camera&&!(hasRooms&&cfg.rooms.some(function(r){return r&&(r.base_image||r.base_camera||r.overview||r.floorplan);})))
      throw new Error('[room-overlay-card] base_image (or base_camera) is required — directly or in rooms[] (or a room that is an overview / floor plan page)');
    const j=JSON.stringify(cfg);
    if(this._rendered&&this._cfgJson===j)return; // identical config — skip full rebuild
    this._cfgJson=j;
    // Warn once about element ids that would break HTML/selector interpolation.
    // Derived instances (nav minis, swipe ghosts, editor previews) carry a copy
    // of a config that was already checked — skip them.
    const _derived=!!(cfg._roc_mini||cfg._roc_ghost||cfg._roc_preview);
    const _badId=/[^A-Za-z0-9_-]/;
    if(!_derived)outer:for(const r of(hasRooms?cfg.rooms:[cfg])){
      if(!r)continue;
      for(const k of['overlays','zones','badges','icons','labels','gauges','vacuum_widgets','glows','blinds','elements','groups']){
        for(const it of(r[k]||[])){
          if(it&&it.id!=null&&_badId.test(String(it.id))){
            rocWarnOnce('[room-overlay-card] element id "'+it.id+'" contains characters outside A-Za-z0-9_- — rendering/selection may misbehave');
            break outer;
          }
        }
      }
    }
    // Warn once about duplicate ids within the same list, per room — _render()
    // caches DOM nodes by id via querySelector, so a second item with the same
    // id renders but its own updates never reach it (the editor's Duplicate
    // button used to be able to produce this itself before it started
    // guaranteeing uniqueness — see rocDupId).
    if(!_derived)outerDup:for(const r of(hasRooms?cfg.rooms:[cfg])){
      if(!r)continue;
      for(const k of['overlays','zones','badges','icons','labels','gauges','vacuum_widgets','glows','blinds','elements','groups']){
        const _seenIds=new Set();
        for(const it of(r[k]||[])){
          if(!it||it.id==null)continue;
          if(_seenIds.has(it.id)){
            rocWarnOnce('[room-overlay-card] duplicate "'+it.id+'" id in '+k+'[] — only the first match ever updates (ids must be unique)');
            break outerDup;
          }
          _seenIds.add(it.id);
        }
      }
    }
    if(hasRooms&&this._roomIdx>=cfg.rooms.length)this._roomIdx=0;
    this._haNewCfg=true; // cards parked for other rooms may no longer be configured (_haTrim)
    this._config=cfg;this._rendered=false;if(this._hass)this._render();
  }

  // Home Assistant sets editMode (and preview) on every card while the DASHBOARD is in edit mode
  // (verified on HA 2026.10.2: masonry, sections and panel views). The card then offers a
  // Studio button of its own (v6.42.0), so the saved Edit-mode setting is no longer needed to
  // reach the studio from the dashboard.
  set editMode(v){
    const n=!!v;
    if(n===!!this._haEdit)return;
    this._haEdit=n;rocIdleSync(this);
    this._syncStudioChip();
  }
  get editMode(){return!!this._haEdit;}
  _syncStudioChip(){
    const sr=this.shadowRoot;if(!sr)return;
    const c=this._config;
    const admin=!(this._hass&&this._hass.user&&this._hass.user.is_admin===false);
    // Sections views cover each card with HA's own click-to-edit layer (hui-card-edit-mode): a
    // button underneath could not be pressed, and HA's editor has the Studio button anyway.
    // Only on the dashboard itself: an ancestor holds the dashboard (lovelace) — not the preview
    // inside HA's card-editor dialog, which HA also puts in edit mode.
    let covered=false,onDash=false;
    for(let n=this,i=0;n&&i<60;i++){
      n=n.parentNode||n.host;if(!n)break;
      if(n.tagName==='HUI-CARD-EDIT-MODE')covered=true;
      if(n.lovelace&&n.lovelace.config){onDash=true;break;}
    }
    const want=!!(this._haEdit&&onDash&&c&&!c.test_mode&&!c._roc_preview&&!c._roc_studio&&!c._roc_mini&&!c._roc_ghost&&admin&&!covered);
    let b=sr.querySelector('.roc-studio-chip');
    if(!want){if(b)b.remove();return;}
    if(b&&b.isConnected)return;
    const host=sr.querySelector('.wrap');if(!host)return;
    b=document.createElement('button');
    b.className='roc-studio-chip';b.type='button';b.title='Open the full-screen Room Card Studio';
    b.innerHTML='&#9998; Studio';
    b.style.cssText='position:absolute;top:8px;right:8px;z-index:900;background:rgba(40,70,140,0.92);color:#fff;border:1px solid rgba(255,255,255,0.4);border-radius:8px;padding:6px 14px;font:600 13px/1.2 sans-serif;cursor:pointer;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);';
    ['pointerdown','mousedown','touchstart','touchend','dblclick'].forEach(function(t){b.addEventListener(t,function(e){e.stopPropagation();},{passive:true});});
    const self=this;
    b.addEventListener('click',function(e){
      e.stopPropagation();e.preventDefault();
      b.disabled=true;
      rocOpenStudio({from:'dashboard',card:self,hass:self._hass})
        .catch(function(err){b.textContent='\u26A0 '+((err&&err.message)||String(err));})
        .then(function(){b.disabled=false;});
    });
    host.appendChild(b);
  }

  set hass(h){
    if(this._config&&!this._config._roc_mini)ROC_LANG=/^[a-z]{2}$/.test(String(this._config.language||''))?String(this._config.language):''; // 8.4.0
    this._hass=h;ROC_TIME_FMT=String((h&&h.locale&&h.locale.time_format)||''); // 8.0.0: 12 / 24 h for the panels' times
    if(!this._config)return;
    if(this._heat)rocHcUpdate(this); // the heating controller (7.2.0) follows its thermostat
    if(this._hp)rocHpUpdate(this); // …and the house panel (7.3.0)
    if(this._lc)rocLcUpdate(this);if(this._xp)rocXpUpdate(this); // …the light controller and the lens panels (7.4.0)
    if(this._hs)rocHsUpdate(this);if(this._ad)rocAdUpdate(this); // …the quick mode and the administration (7.5.0)
    if(!this._rendered){this._render();return;}
    // Embedded cards do their own change detection — always forward hass
    // (even while off-screen, so they're current the moment the card scrolls back)
    for(const k in this._cardEls){try{this._cardEls[k].hass=h;}catch(_){}}
    for(const k in(this._secCardEls||{})){try{this._secCardEls[k].hass=h;}catch(_){}}
    for(const el of(this._navCardEls||[]))try{el.hass=h;}catch(_){}
    for(const ri in(this._navMiniEls||{}))try{this._navMiniEls[ri].el.hass=h;}catch(_){}
    for(const ri in(this._ovMiniEls||{}))try{this._ovMiniEls[ri].el.hass=h;}catch(_){}
    for(const m of(this._nvMinis||[]))try{m.el.hass=h;}catch(_){} // 8.8.0: the panel's pictures
    for(const el of(this._ovCardEls||[]))try{el.hass=h;}catch(_){}
    for(const el of(this._stripCardEls||[]))try{el.hass=h;}catch(_){}
    for(const o of(this._lcEls||[]))try{o.el.hass=h;}catch(_){}
    // Only trust _visible while an IntersectionObserver is actually alive to
    // flip it back. Without this, ANY future path that loses the IO turns a
    // stale `_visible=false` into a permanently frozen card (see the v5.9.14
    // note on disconnectedCallback). Browsers without IO keep _io null and so
    // never suppress updates at all — which is the correct fallback.
    if(!this._visible&&this._io)return;
    // floor plan page: Home Assistant switched dark / light mode → theme_by may pick another theme
    if(this._fpActive&&this._fpInst&&this._fpInst._lastDark!==!!(h.themes&&h.themes.darkMode))this._fpInst.setHass(h);
    if(this._relevantEntities){
      const s=h.states,p=this._prevStates;
      const chg=this._relevantEntities.some(id=>s[id]?.state!==p[id])
        ||(this._relevantAttrSources&&this._relevantAttrSources.some(a=>s[a.entity]?.attributes[a.attr]!==p[a.entity+'.'+a.attr]));
      if(!chg){
        // Active room untouched — maybe another room's thumbnail/chip changed
        const navChg=(this._navEntities&&this._navEntities.length&&this._navEntities.some(id=>s[id]?.state!==p[id]))
          ||(this._navAttrSources&&this._navAttrSources.length&&this._navAttrSources.some(a=>s[a.entity]?.attributes[a.attr]!==p[a.entity+'.'+a.attr]));
        if(navChg)this._schedule(true);
        return;
      }
    }
    this._schedule(false);
  }

  // Batched update; navOnly refreshes just the nav thumbnails/chips.
  // A pending nav-only frame upgrades to a full one if a full request lands first.
  // rAF while visible (paint-aligned), setTimeout(0) while hidden — rAF NEVER
  // fires in background tabs (browser_mod popups, secondary windows), which
  // would queue state updates forever and leave a stale card on re-focus.
  _schedule(navOnly){
    if(navOnly)this._navDirty=true;else this._fullDirty=true;
    if(this._rafPending)return;
    this._rafPending=true;
    const run=()=>{
      this._rafPending=false;
      const full=this._fullDirty;this._fullDirty=false;this._navDirty=false;
      if(!this._hass||!this._rendered)return;
      if(full)this._update();else this._updateNav();
    };
    if(typeof document!=='undefined'&&document.hidden)setTimeout(run,0);
    else requestAnimationFrame(run);
  }

  _extractEntities(obj,ids=new Set(),attrs=new Set()){
    if(!obj||typeof obj!=='object')return{ids,attrs};
    if(typeof obj.entity==='string'){
      ids.add(obj.entity);
      if(typeof obj.attribute==='string')attrs.add(obj.entity+' '+obj.attribute);
    }
    if(typeof obj.color_from==='string'){
      ids.add(obj.color_from);
      attrs.add(obj.color_from+' rgb_color');
      attrs.add(obj.color_from+' color_temp_kelvin');
    }
    if(typeof obj.daylight==='string'){ // a filter that follows the light outside (8.1.0)
      ids.add(obj.daylight);attrs.add(obj.daylight+' cloud_coverage');ids.add('sun.sun');attrs.add('sun.sun elevation');
      if(typeof obj.cover==='string'){ids.add(obj.cover);attrs.add(obj.cover+' current_position');}
    }
    for(const v of Object.values(obj)){
      if(Array.isArray(v))v.forEach(i=>{
        if(typeof i==='string'&&/^[a-z_]+\.[a-z0-9_]+$/.test(i))ids.add(i); // entity-id strings in plain lists (e.g. embedded entities cards)
        else this._extractEntities(i,ids,attrs);
      });
      else if(v&&typeof v==='object')this._extractEntities(v,ids,attrs);
    }
    return{ids,attrs};
  }

  _extractAttrSources(cfg){
    const out=[];
    const add=function(entity,attr){if(entity&&attr)out.push({entity,attr});}
    ;(cfg.brightness_model?.source||[]).forEach(function(s){add(s.entity,s.attribute);});
    (cfg.gauges||[]).forEach(function(g){add(g.entity,g.attribute);if(g.alert_conditions?.attribute)add(g.alert_conditions.entity,g.alert_conditions.attribute);});
    (cfg.labels||[]).forEach(function(l){add(l.entity,l.attribute);});
    (cfg.icons||[]).forEach(function(ico){add(ico.entity);});
    // a cover's position moves without its state changing (many covers never report opening /
    // closing): the blind and its cover control follow current_position itself (7.0.0-beta.4)
    (cfg.blinds||[]).forEach(function(bl){add(bl.entity,bl.attribute);if(/^cover\./.test(String(bl.entity||''))&&bl.attribute!=='current_position')add(bl.entity,'current_position');});
    // Glow strength/colour come from brightness + colour attributes, not the
    // on/off state alone — without these, dimming or re-colouring an already-on
    // light never re-triggers _update() (only a state flip, or a forced
    // re-render such as dragging the glow in edit mode, did).
    (cfg.glows||[]).forEach(function(g){add(g.entity,'brightness');add(g.entity,'rgb_color');add(g.entity,'color_temp_kelvin');add(g.entity,'color_temp');});
    // Native light pills show the brightness and the colour, and both change while the state
    // stays "on" (a wall dimmer, an automation, another device) — 7.0.1: the pill kept the old value.
    const lc=cfg.light_controls;
    if(lc&&lc.style==='native'&&Array.isArray(lc.entities))lc.entities.forEach(function(x){
      const id=x&&typeof x==='object'?x.entity:x;
      if(typeof id==='string'){add(id,'brightness');add(id,'rgb_color');add(id,'color_temp_kelvin');}
    });
    return out;
  }

  getCardSize(){return 4;}

  // defEntity (7.0.0-beta.4): the element's own entity — `toggle` / `more-info` without one act on
  // it, like Home Assistant's own cards (they used to do nothing).
  _addZoneListeners(el,tapAction,holdAction,doubleTapAction,holdDelay,defEntity){
    const delay=holdDelay??500;
    const _x=this._exec.bind(this),run=function(a,e){_x(a,e,defEntity);};
    let holdTimer=null,showTimer=null,held=false,tapTimer=null,lastTapTime=0,ring=null;
    // Scroll-vs-tap: touchmove already cancels the hold timer, but a finger
    // that started a page scroll on top of a tappable element still fired
    // its tap_action on release (v6.12.2 fix) — track how far the touch
    // travelled and swallow the tap once it moved past a small jitter
    // threshold, exactly like native tap-vs-scroll disambiguation.
    let touchX=0,touchY=0,scrolled=false;
    const self=this;
    // Hold progress ring — fills over the hold delay, turns green when the hold
    // threshold is reached (so you know it registered). Global opt-out: hold_feedback:false.
    const fb=holdAction&&!(self._roomCfg&&self._roomCfg.hold_feedback===false);
    const fbColor=(self._roomCfg&&self._roomCfg.hold_color)||'';
    const sd=Math.min(140,Math.round(delay*0.25)); // small delay so quick taps don't flash the ring
    const startHold=function(dur){
      if(!fb||ring)return;
      ring=document.createElement('div');
      ring.className='roc-hold';
      ring.style.setProperty('--roc-hold-dur',dur+'ms');
      if(fbColor)ring.style.setProperty('--roc-hold-color',fbColor);
      ring.innerHTML='<svg viewBox="0 0 36 36"><circle class="roc-hold-trk" cx="18" cy="18" r="16"></circle><circle class="roc-hold-bar" cx="18" cy="18" r="16"></circle></svg>';
      el.appendChild(ring);
    };
    const doneHold=function(){if(ring)ring.classList.add('done');};
    const cancel=function(){clearTimeout(holdTimer);clearTimeout(showTimer);if(ring){ring.remove();ring=null;}};
    const press=function(e){
      held=false;scrolled=false;cancel();
      if(e&&e.touches&&e.touches[0]){touchX=e.touches[0].clientX;touchY=e.touches[0].clientY;}
      if(holdAction){
        showTimer=setTimeout(function(){startHold(delay-sd);},sd);
        holdTimer=setTimeout(function(){
          held=true;doneHold();
          // Tactile confirmation the MOMENT the hold threshold is reached —
          // distinct from _exec()'s haptic (which fires later, on release,
          // for whichever action actually ran). Same opt-out as everywhere
          // else in the card: top-level `haptic: false`.
          if(self._config.haptic!==false)try{window.dispatchEvent(new CustomEvent('haptic',{detail:'medium'}));}catch(_){}
        },delay);
      }
    };
    const onTap=function(e){
      if(el._rocSlid){el._rocSlid=false;return;} // slider drag just ended — swallow the tap
      if(held){if(holdAction)run(holdAction,e);held=false;return;}
      if(doubleTapAction){
        const now=Date.now();
        if(now-lastTapTime<350){ // double tap works even without tap_action
          if(tapTimer){clearTimeout(tapTimer);tapTimer=null;}
          lastTapTime=0;
          run(doubleTapAction,e);
        }else{
          lastTapTime=now;
          if(tapAction)tapTimer=setTimeout(function(){tapTimer=null;run(tapAction,e);},350);
        }
      }else{
        if(tapAction)run(tapAction,e);
      }
    };
    el.addEventListener('keydown',function(e){
      // keyboard: the tap action, else (an element with only hold / double tap) that one (7.0.0-beta.4)
      if(e.key==='Enter'||e.key===' '){const ka=tapAction||holdAction||doubleTapAction;if(ka)run(ka,e);else{e.preventDefault();}}
    });
    el.addEventListener('touchstart',press,{passive:true});
    el.addEventListener('touchend',function(e){
      cancel();e.stopPropagation();e.preventDefault();
      if(scrolled){scrolled=false;held=false;return;} // finger dragged (page scroll) — not a tap
      onTap(e);
    });
    el.addEventListener('touchmove',function(e){
      cancel();
      if(!scrolled&&e.touches&&e.touches[0]){
        const dx=e.touches[0].clientX-touchX,dy=e.touches[0].clientY-touchY;
        if(dx*dx+dy*dy>100)scrolled=true; // >~10px — a drag/scroll, not finger jitter on a tap
      }
    },{passive:true});
    el.addEventListener('touchcancel',function(){cancel();held=false;});
    el.addEventListener('mousedown',press);
    el.addEventListener('click',function(e){
      cancel();e.stopPropagation();e.preventDefault();onTap(e);
    });
    el.addEventListener('mouseleave',function(){cancel();held=false;});
  }

  _pad(r){
    const ratio=rocRatio(r)||rocRatio('16/9');
    return ratio?((100/ratio).toFixed(4)+'%'):'56.25%';
  }

  _preloadImages(){
    const c=this._config;
    // Collect images from a room (or the flat config) — in multi-room every room
    // has its own base_image, so we must walk rooms[], not just the root.
    const addImgs=function(r,set){
      if(!r)return;
      if(r.base_image)set.add(r.base_image);
      for(const bc of(r.base_image_conditions||[])){if(bc.image)set.add(bc.image);}
      for(const ov of(r.overlays||[])){
        if(ov.image)set.add(ov.image);
        if(ov.state_images)ov.state_images.forEach(function(m){if(m.image)set.add(m.image);});
      }
    };
    // Active room + swipe neighbours load now; the rest of a large multi-room
    // config waits for browser idle time (keeps dashboard load light).
    const now=new Set(),later=new Set();
    if(Array.isArray(c.rooms)&&c.rooms.length){
      const n=c.rooms.length,cur=this._roomIdx;
      c.rooms.forEach((r,ri)=>{
        const near=n<=3||ri===cur||ri===rocStep(c,cur,1,this._profile)||ri===rocStep(c,cur,-1,this._profile);
        addImgs(r,near?now:later);
      });
    }else addImgs(c,now);
    // Per-image natural aspect cache — every room may use a different image with a
    // different resolution, so lock_aspect:true must detect each one separately.
    // 7.0.5: a room switch made a new Image for every nearby picture, and each one already in the
    // cache laid the card out again (synchronously, mid-render). The previous render's images are
    // reused, and the stage is laid out again only for a ratio it did not know yet.
    const _plPrev={};(this._preloadImgs||[]).forEach(function(im){if(im&&im._rocUrl)_plPrev[im._rocUrl]=im;});
    this._preloadImgs=[];const _plSelf=this;
    const load=function(url){
      if(_plPrev[url]){_plSelf._preloadImgs.push(_plPrev[url]);return;}
      const img=new Image();img._rocUrl=url;
      const grab=function(){if(img.naturalWidth&&img.naturalHeight){const r=img.naturalWidth/img.naturalHeight;if(_plSelf._imgRatios[url]!==r){_plSelf._imgRatios[url]=r;_plSelf._layoutStage();}}};
      img.onload=grab;
      img.src=url;
      if(img.complete)grab(); // already cached → measure synchronously
      _plSelf._preloadImgs.push(img);
    };
    now.forEach(load);
    const laterArr=[...later].filter(function(u){return!now.has(u);});
    if(laterArr.length){
      const idle=window.requestIdleCallback||function(f){setTimeout(f,1500);};
      idle(function(){laterArr.forEach(load);});
    }
  }

  // Design aspect for lock_aspect: true → base image's natural ratio (auto),
  // or an explicit "W/H" / number. null = feature off (default behaviour).
  _designAspect(){
    const la=(this._roomCfg&&this._roomCfg.lock_aspect)??(this._config&&this._config.lock_aspect);
    if(!la)return null;
    if(la===true){const bi=this._roomCfg&&this._roomCfg.base_image;return(bi&&this._imgRatios[bi])||null;}
    return rocRatio(la);
  }

  // Budget-fit for the intrinsic (auto-row) image box: CSS aspect-ratio sizes
  // the wrap from WIDTH alone (height = width/aspect), blind to the card's
  // height budget — on short viewports the grid total exceeds the pinned card,
  // ha-card clips the overflow and bottom-anchored chips vanish below the
  // edge. When the width-derived height doesn't fit the remaining budget
  // (card height minus the other rows), shrink the box to fit the HEIGHT and
  // keep the design aspect — the image letterboxes (side bars) instead of
  // being cropped, and every stage-glued element stays on it. Fits back up
  // automatically when space returns.
  _layoutFitWrap(){
    if(!this.shadowRoot||!this._config)return;
    const c=this._roomCfg||this._config;
    // Viewport-height budget fitting is irrelevant to a mini — it always
    // renders at a fixed reference width/auto height (see _isMini), never in
    // viewport-height mode — and its card/region rects sit inside a scaled
    // thumbnail host, not a real scrolling page, so the budget math here
    // wouldn't mean anything useful for it anyway.
    if(c._roc_ghost||c._roc_mini)return;
    if(this._profile==='portrait'&&((this._config.layout&&this._config.layout.height)||'viewport')==='viewport')return; // natural portrait sizes itself ('fill' pins it — falls through to the fit-check below
    const wrap=this._elWrap();
    if(!wrap||!wrap.style.aspectRatio)return; // only the intrinsic image box
    const region=wrap.parentElement;
    const card=this._elCard();
    if(!region||!card)return;
    const da=parseFloat(wrap.style.aspectRatio)||16/9;
    const cardR=card.getBoundingClientRect();
    const regR=region.getBoundingClientRect();
    if(!(cardR.height>0)||!(regR.width>0))return;
    // Use the INTENDED card height (we own the inline px) rather than the
    // rect — a theme/HA transition can animate the box for ~300ms and a fit
    // computed from a mid-flight rect feeds the next mismeasurement (the
    // v4.6.1 edit-mode "breathing" loop). ha-card also gets transition:none.
    const _ih=/^[\d.]+px$/.test(card.style.height)?parseFloat(card.style.height):NaN; // '100%' / '90vh' are not pixels
    const cardBottom=cardR.top+((isFinite(_ih)&&_ih>0)?_ih:cardR.height);
    // Height budget: from the region's top edge to the card's bottom, minus
    // rows placed BELOW the image (from the layout definition — geometry of
    // an already-overflowing grid is unreliable). Regions sharing a below-row
    // count once (max per row).
    const lp=this._lp||{place:{}};
    const imgEnd=rocRowEnd(lp.place&&lp.place.image&&lp.place.image.row);
    const belowRows={};
    this.shadowRoot.querySelectorAll('.roc-reg').forEach(el=>{
      const rg=el.dataset.reg;if(rg==='image')return;
      const pl=lp.place&&lp.place[rg];if(!pl)return;
      const st=rocRowStart(pl.row);
      if(st>=imgEnd){const h=el.getBoundingClientRect().height;if(!(belowRows[st]>=h))belowRows[st]=h;}
    });
    let belowH=0;for(const k in belowRows)belowH+=belowRows[k];
    const budget=Math.floor(cardBottom-regR.top-belowH);
    const naturalH=regR.width/da;
    const target=Math.floor(Math.min(naturalH,Math.max(120,budget)));
    if(target>=Math.floor(naturalH)-1){ // fits — restore pure intrinsic sizing
      if(wrap.style.height!=='auto'){wrap.style.height='auto';wrap.style.width='';wrap.style.marginLeft='';wrap.style.marginRight='';this._layoutStage();}
      return;
    }
    const w=Math.min(Math.floor(regR.width),Math.floor(target*da));
    if(wrap.style.height===target+'px'&&wrap.style.width===w+'px')return; // settled
    wrap.style.height=target+'px';
    wrap.style.width=w+'px';
    wrap.style.marginLeft='auto';wrap.style.marginRight='auto'; // centre — side bars show the card background
    this._layoutStage();
  }

  _layoutStage(){
    if(!this.shadowRoot)return;
    const content=this._elContent();
    const wrap=this._elWrap();
    if(!content||!wrap)return;
    const c=this._roomCfg||this._config;if(!c)return;
    if(this._ovActive||this._fpActive)return; // overview / floor plan page: .content is inset:0, no photo stage
    const prof=this._vt||'landscape';
    // Design aspect: lock_aspect wins (explicit / auto from image), else aspect_ratio.
    const da=this._designAspect()||rocRatio(tVal(c.aspect_ratio,prof))||16/9;
    const fit=(tVal(c.image_fit,prof)==='contain')?'contain':'cover';
    const align=tVal(c.image_align,prof)||'center';
    if(wrap.style.aspectRatio){ // intrinsic (auto-row) image box follows the design aspect
      const _as=da.toFixed(4);
      if(wrap.style.aspectRatio!==_as)wrap.style.aspectRatio=_as;
    }
    // offsetWidth/offsetHeight, NOT getBoundingClientRect(): the latter reports
    // the PAINTED (post-transform/zoom) size, which for a scaled-down
    // nav.live:full mini is smaller than the size its own CSS (%, aspect-ratio)
    // actually lays out at — pinning .content from that shrunk rect corrupts
    // every %-positioned child inside it (gauges, badges, icons…). offset*
    // always reports the true CSS layout box, immune to any ancestor visual
    // transform, so this stays correct regardless of how (or whether) a mini
    // is being scaled down for its thumbnail.
    const r={width:wrap.offsetWidth,height:wrap.offsetHeight};
    if(!(r.width>0)||!(r.height>0))return;
    const key=Math.round(r.width)+'x'+Math.round(r.height)+':'+da.toFixed(4)+':'+fit+':'+align;
    if(content.dataset.rocStage===key)return; // unchanged
    const st=(fit==='contain'?containStage:coverStage)(r.width,r.height,da,align);
    if(!st)return;
    content.style.position='absolute';content.style.inset='auto';
    content.style.width=st.w+'px';content.style.height=st.h+'px';
    content.style.left=st.left+'px';content.style.top=st.top+'px';
    content.dataset.rocStage=key;
  }

  // Viewport-mode root height: measure the card's real top offset (header +
  // view padding + safe-area) and pin the height in px; the CSS calc() set at
  // render is only the first-paint fallback. Re-run on window resize.
  // Best-effort: HA appends its own per-card "actions" bar (Edit / Move to
  // view / …) as a REAL sibling after the card while the dashboard is being
  // edited (hui-card-options > ha-card.type-panel > .card-actions), not an
  // overlay — so a card pinned to the exact viewport bottom pushes that bar
  // below the fold. HA marks edit mode with an 'edit-mode' class on an
  // ancestor; walk up to detect it, then measure the actions bar's REAL
  // rendered height (never hardcoded) so we can reserve exactly that much
  // room. This reaches into HA's internal, non-public, version-specific DOM
  // (verified live 2026-07) — any miss/throw just returns 0, i.e. today's
  // behaviour, never a hard failure.
  _editBarHeight(){
    try{
      let node=this,guard=0,inEdit=false;
      while(node&&guard++<12){
        if(node.classList&&node.classList.contains('edit-mode')){inEdit=true;break;}
        node=node.parentElement||(node.getRootNode&&node.getRootNode()&&node.getRootNode().host)||null;
      }
      if(!inEdit)return 0;
      node=this;guard=0;
      while(node&&guard++<12){
        // Current HA: the actions bar lives in hui-card-options' shadowRoot.
        // Reserve = the bar block's OWN height + vertical margins — never a
        // position difference against our card, which would be circular (it
        // measures a layout our own height just changed). Verified live 2026-07.
        if(node.tagName==='HUI-CARD-OPTIONS'&&node.shadowRoot){
          const bar=node.shadowRoot.querySelector('.card-actions');
          if(bar){
            const br=bar.getBoundingClientRect();
            if(br.height>0){
              const bcs=(node.ownerDocument.defaultView||window).getComputedStyle(bar);
              return Math.ceil(br.height+(parseFloat(bcs.marginTop)||0)+(parseFloat(bcs.marginBottom)||0));
            }
          }
        }
        // Legacy HA: hui-card-options > ha-card.type-panel > .card-actions
        const host=node.getRootNode&&node.getRootNode()&&node.getRootNode().host;
        if(host&&host.tagName==='HA-CARD'&&host.shadowRoot){
          const bar=host.shadowRoot.querySelector('.card-actions');
          if(bar){const rr=bar.getBoundingClientRect();if(rr.height>0)return Math.ceil(rr.height);}
        }
        node=node.parentElement||host||null;
      }
    }catch(_){}
    return 0;
  }

  // ---- Root-height pin: trigger inventory --------------------------------
  // Every hook that can ask for a re-pin goes through _requestPin(reason).
  // Direct _layoutRootHeight() calls are reserved for first paint (sync, no
  // flash). The inventory — WHY each hook exists (v5.0 consolidation):
  //   render tail          first paint (direct, sync)
  //   +250ms after render  fonts/images settle — NOT a DOM mutation
  //   _scRo (scroller RO)  header settling, edit toolbars resize the scroller
  //   _bodyRo (body RO)    exotic embeds where the page itself scrolls
  //   window resize        window/profile changes
  //   _pvMo (MO)           edit ENTER/EXIT — hui-panel-view/-card-options
  //                        shadow trees are the ONLY observable truth (no
  //                        event, no resize, no dis/connect — verified live)
  //   _watchEditBar (MO)   actions bar mounting later than the transition
  //   location-changed     HA client-side navigation (view switch, back/fwd)
  //   1s piggyback         last-resort safety on state updates (early-outs)
  //   connectedCallback    HA moved the card (view switch) — full rewire
  // Coalescing: any number of requests inside one task collapse into ONE
  // recalc on the next microtask (background-tab safe — NEVER rAF here).
  _requestPin(reason){
    if(window.ROC_DEBUG)try{console.debug('[roc] pin request:',reason);}catch(_){}
    if(this._pinQueued)return;
    this._pinQueued=true;
    const self=this;
    const mt=typeof queueMicrotask==='function'?queueMicrotask:function(f){Promise.resolve().then(f);};
    mt(function(){
      self._pinQueued=false;
      if(!self._rendered)return;
      try{self._layoutRootHeight();}catch(_){}
    });
  }

  // Cached refs to the three structural nodes the layout engine measures on
  // every pass. _render() sets them directly; these accessors re-resolve if the
  // cached node no longer belongs to the current shadow tree (which is exactly
  // what innerHTML replacement does to it), so they stay correct without any
  // manual invalidation. Before v5.10.0 each layout pass re-queried all three —
  // 11 querySelector calls per ResizeObserver callback, once per frame during
  // a resize drag.
  _elWrap(){const e=this._wrapEl;return(e&&e.getRootNode()===this.shadowRoot)?e:(this._wrapEl=this.shadowRoot?this.shadowRoot.querySelector('.wrap'):null);}
  _elContent(){const e=this._contentEl;return(e&&e.getRootNode()===this.shadowRoot)?e:(this._contentEl=this.shadowRoot?this.shadowRoot.querySelector('.content'):null);}
  _elCard(){const e=this._cardEl;return(e&&e.getRootNode()===this.shadowRoot)?e:(this._cardEl=this.shadowRoot?this.shadowRoot.querySelector('ha-card'):null);}

  // Coalesce a burst of layout requests into one pass. Several observers can
  // fire within the same frame; without this each one ran its own sequence.
  // stageOnly requests (the .wrap box changed, but not the card) upgrade to a
  // full fit if a full request lands in the same microtask — same pattern as
  // _schedule()'s nav-only/full upgrade. Microtask timing matches _requestPin.
  _requestLayout(stageOnly){
    if(!stageOnly)this._layoutFitDirty=true;
    if(this._layoutQueued)return;
    this._layoutQueued=true;
    const self=this;
    const mt=typeof queueMicrotask==='function'?queueMicrotask:function(f){Promise.resolve().then(f);};
    mt(function(){
      self._layoutQueued=false;
      const full=self._layoutFitDirty;self._layoutFitDirty=false;
      if(!self._rendered)return;
      try{if(full)self._layoutFitWrap();self._layoutStage();}catch(_){}
    });
  }

  // Nearest scrollable ancestor across shadow boundaries — HA's view scroller
  // (falls back to documentElement). Cached per instance; HA recreates the
  // card whenever it rebuilds the surrounding DOM (view switch, edit toggle),
  // so a fresh card always re-resolves. _render() also clears the cache.
  _scrollParent(){
    if(this._scrollEl&&this._scrollEl.isConnected)return this._scrollEl;
    let node=this,guard=0;
    while(node&&guard++<40){
      if(node.nodeType===1&&node!==this){
        try{
          const cs=(node.ownerDocument.defaultView||window).getComputedStyle(node);
          const oy=cs.overflowY;
          if((oy==='auto'||oy==='scroll'||oy==='overlay')&&node.clientHeight>0){this._scWasEl=true;return(this._scrollEl=node);}
        }catch(_){}
      }
      node=node.parentElement||(node.getRootNode&&node.getRootNode()&&node.getRootNode().host)||null;
    }
    // Degradation notice: a dashboard that once resolved a real scroller and
    // suddenly doesn't points at an HA internal-DOM change — say so ONCE
    // instead of silently falling back (behaviour still degrades gracefully).
    if(this._scWasEl&&!this._scDegraded){this._scDegraded=true;try{console.debug('[room-overlay-card] scroll container no longer resolves — falling back to documentElement (HA DOM change?)');}catch(_){}}
    return(this._scrollEl=document.documentElement);
  }

  _layoutRootHeight(){
    if(!this.shadowRoot||!this._config)return;
    const c=this._roomCfg||this._config;
    if(c._roc_ghost||c._roc_preview||c._roc_mini||rocIsStubCfg(this._config))return;
    const _lh=(this._config.layout&&this._config.layout.height)||'viewport';
    if(_lh!=='viewport'&&_lh!=='fill')return;
    if(this._profile==='portrait'&&_lh==='viewport'&&!this._ovActive&&!this._fpActive)return; // natural content height — nothing to pin ('fill' pins portrait too; so does an overview page — O9)
    const card=this._elCard();
    if(!card)return;
    const r=this.getBoundingClientRect();
    if(!(r.width>0))return; // display:none / not laid out yet
    // Scroll-INDEPENDENT top offset: distance from the scroller's content top
    // (rect diff + current scrollTop), not from the viewport. The old
    // viewport-relative math bailed whenever the page was scrolled (r.top<0)
    // — and a card pinned too tall causes exactly that scroll, so one bad pin
    // could never self-heal. Container math stays valid scrolled, in edit
    // mode, and while HA's header settles.
    const sc=this._scrollParent();
    const _winSc=sc===document.documentElement||sc===document.body;
    let avail,top;
    // visualViewport (when available) tracks mobile dynamic toolbars that
    // window.innerHeight misses; identical on desktop.
    if(_winSc){avail=(window.visualViewport&&window.visualViewport.height)||window.innerHeight||0;top=r.top+(window.scrollY||0);}
    else{const cr=sc.getBoundingClientRect();avail=sc.clientHeight;top=r.top-cr.top+sc.scrollTop-(sc.clientTop||0);}
    if(!(avail>0))return;
    top=Math.max(0,top);
    // floor (not round): a fraction of a px short never scrolls, a fraction
    // over always does (sub-pixel rounding measured live).
    let h=Math.floor(avail-top)-this._editBarHeight();
    h=Math.max(200,h);
    // Steady-state early out: raw height unchanged, nothing was absorbed last
    // time AND nothing overflows now. An ABSORBED height must NOT early-out on
    // "raw unchanged" alone — the overflow it reacted to may be gone (e.g. it
    // was a transient), and the card would stay stuck short forever.
    const ovPre=_winSc?(document.documentElement.scrollHeight-(window.innerHeight||0)):(sc.scrollHeight-sc.clientHeight);
    if(Math.abs(h-(this._rootHRaw||0))<=1&&this._rootHPx===this._rootHRaw&&ovPre<=1)return;
    this._rootHRaw=h;
    card.style.height=h+'px'; // full (raw) height first, then measure what overflows
    // Residual-overflow absorption: view wrappers add bottom padding (and HA
    // may stack small siblings — e.g. the edit-mode card-actions bar) BELOW
    // the card inside the scroller — invisible to any top-offset math.
    // Measure what actually overflows after pinning and absorb it, capped at
    // 160px so a genuinely tall page (user content below the card) keeps its
    // scrollbar instead of crushing the card. Both writes happen in the same
    // task, so no intermediate paint.
    const ov=_winSc?(document.documentElement.scrollHeight-(window.innerHeight||0)):(sc.scrollHeight-sc.clientHeight);
    if(ov>1&&ov<=160)h=Math.max(200,h-Math.ceil(ov));
    this._rootHPx=h;
    card.dataset.rocH=String(h);
    if(card.style.height!==h+'px')card.style.height=h+'px';
    if(window.ROC_DEBUG)try{console.debug('[roc] pin:',{scroller:sc.tagName+(sc.id?'#'+sc.id:''),winSc:_winSc,avail:avail,top:top,editBar:this._editBarHeight(),raw:this._rootHRaw,pinned:h,absorbed:this._rootHRaw-h});}catch(_){}
    this._layoutFitWrap();
    this._layoutStage();
    // (v5.0) The 300ms "self-heal" re-check that used to live here is gone:
    // it existed for transient rects during HA's edit-mode DOM shuffles,
    // which the _pvMo MutationObserver now catches deterministically.
  }

  // IntersectionObserver — suppress updates while the card is off-screen.
  // Called from _render AND from connectedCallback: an IO whose disconnect()
  // ran is still a perfectly usable object (disconnect only drops the target
  // list), so a reconnect just needs a fresh observe(). Creating it here rather
  // than inline in _render is what makes that possible.
  _wireVisibility(){
    if(typeof IntersectionObserver==='undefined')return; // no IO → _visible stays true forever (see the guard in set hass)
    if(this._io)this._io.disconnect();
    else{
      const self=this;
      this._io=new IntersectionObserver(function(entries){
        const was=self._visible;
        self._visible=entries[entries.length-1].isIntersecting;
        // 7.0.5: only on hidden → visible. Every render observes anew, and the first report
        // ("visible") ran a second full state pass right after the render's own.
        if(self._visible&&!was&&self._hass&&self._rendered)self._update();
      },{threshold:0});
    }
    this._io.observe(this);
  }

  // 30 s ticker for `format: relative` labels. Idempotent — safe to call from
  // both _render and connectedCallback.
  _wireRelTimer(){
    if(this._relTimer){clearInterval(this._relTimer);this._relTimer=null;}
    if(!this._relNeeded)return;
    const self=this;
    this._relTimer=setInterval(function(){
      if(self._visible&&self._hass&&self._rendered)self._update();
    },30000);
  }

  // All layout observers & listeners in one place — called from _render AND
  // from connectedCallback. HA MOVES the card element when toggling dashboard
  // edit mode (it gets wrapped into / unwrapped from hui-card-options), which
  // fires disconnectedCallback → all observers are disconnected and nulled.
  // The old connectedCallback "re-attach" used `if(this._ro)this._ro.observe()`
  // — dead code after the nulling — so a card that went through an edit-mode
  // toggle had NO layout triggers left and stayed mis-sized until a state
  // update or swipe happened to re-render it. Recreating everything here on
  // every (re)connect is cheap and makes the edit transitions self-correcting.
  _wireLayoutObservers(){
    const self=this;
    // Restricted instances (swipe ghost / editor preview / nav.live:full mini,
    // §3 of NAV_LIVE_FULL_PLAN.md) are never a top-level HA dashboard card — they
    // have no meaningful scroller/body/hui-panel-view relationship of their own
    // (a MutationObserver walk from deep inside a thumbnail resolves the SAME
    // ancestors the OUTER card already watches, so one per mini would just be a
    // duplicate observer on a node someone else already owns). They still get
    // their OWN box + wrap-box resize handling below (image aspect-fit; needed
    // even at thumbnail scale) — only the viewport-pin machinery is skipped.
    const _rc=this._roomCfg||this._config;
    const _restricted=!!(_rc&&(_rc._roc_ghost||_rc._roc_preview||_rc._roc_mini));
    if(window.ResizeObserver){
      if(this._ro)this._ro.disconnect();
      // Coalesced + narrowed (v5.10.0): a geometry event runs the layout pass
      // and _applyResizeStyles(), NOT the full _update() state pass it used to.
      this._ro=new ResizeObserver(function(){if(self._rendered){self._requestLayout();self._applyResizeStyles();}});
      this._ro.observe(this);
      // The image region's height changes independently of the card (grid %),
      // so the cover-stage watches its own box too.
      if(this._wrapRo)this._wrapRo.disconnect();
      const _wEl=this._elWrap();
      if(_wEl){this._wrapRo=new ResizeObserver(function(){if(self._rendered)self._requestLayout(true);});this._wrapRo.observe(_wEl);}
      // Root-height pin (viewport mode): watch the SCROLLER's own box. HA
      // keeps document.body at a fixed height (the app scrolls inside), so a
      // body observer misses header settling and edit-mode toolbars entirely
      // — but both change the scroll container's box, which this catches.
      // body stays observed too as a fallback for exotic embeds where the
      // page itself scrolls. Restricted instances never pin a viewport height
      // (_layoutRootHeight already no-ops for them) — skip creating these.
      if(this._scRo){this._scRo.disconnect();this._scRo=null;}
      if(this._bodyRo){this._bodyRo.disconnect();this._bodyRo=null;}
      if(!_restricted){
        if(!this._navKeep)this._scrollEl=null; // re-resolve on every (re)wire (edit toggle rebuilds HA's DOM) — not on a room switch (7.0.5: a style read up the whole dashboard)
        const _scEl=this._scrollParent();
        if(_scEl&&_scEl.nodeType===1){
          this._scRo=new ResizeObserver(function(){self._requestPin('scroller-resize');});
          this._scRo.observe(_scEl);
        }
        if(document.body){
          this._bodyRo=new ResizeObserver(function(){self._requestPin('body-resize');});
          this._bodyRo.observe(document.body);
        }
      }
    }
    if(!this._winHandler){this._winHandler=this._onWinResize.bind(this);window.addEventListener('resize',this._winHandler);}
    // 'location-changed' catches HA client-side navigations (view switches,
    // back/forward). Verified live: the edit-mode toggle does NOT fire it and
    // does NOT move the card element either (no dis/connect) — it only
    // rebuilds hui-panel-view's shadow tree around us. So this listener is a
    // helper for navigations, while the panel-view MutationObserver below is
    // THE deterministic edit ENTER/EXIT hook. Double-rAF lets HA finish its
    // DOM shuffle before measuring. Restricted instances are never themselves
    // navigated to/from — skip.
    if(this._locHandler){window.removeEventListener('location-changed',this._locHandler);window.removeEventListener('popstate',this._locHandler);this._locHandler=null;}
    if(!_restricted&&!this._locHandler){
      // setTimeout(0), NOT rAF — rAF never fires in background tabs (kiosk
      // dashboards!) or during HA view transitions; a 0-delay task runs the
      // moment the current work (HA's navigation handling) is done.
      // One run per navigation (7.0.4): a navigate action — the card's own, like HA's custom-card
      // helpers — fires location-changed AND popstate back to back, which used to run this twice.
      this._locHandler=function(){if(self._locT)return;self._locT=setTimeout(function(){
        self._locT=null;
        if(!self._rendered)return;
        self._requestPin('location-changed');
        self._watchEditBar();
      },0);};
      window.addEventListener('location-changed',this._locHandler);
      window.addEventListener('popstate',this._locHandler);
    }
    // Edit ENTER/EXIT: watch the trees that HA actually mutates. Verified
    // live: the toggle fires NO window event and does NOT even dis/connect
    // the card element (HA moves it atomically) — the only observable truth
    // is the DOM around us: hui-panel-view's shadow tree gains/loses the
    // hui-card-options wrapper, and the actions bar mounts inside
    // hui-card-options' OWN shadowRoot (a separate tree). Watch both; after
    // a structural change re-adopt the (possibly new) wrapper's shadow.
    // Neither tree ever contains our own DOM (that lives in OUR shadow root,
    // and slotted light content stays in the light tree), so these observers
    // are silent except on real HA transitions. No polling, no timers.
    // Restricted instances skip this entirely — see note at the top of this
    // method: the ancestor walk from deep inside a nested instance resolves
    // the OUTER card's own hui-panel-view, which the outer card already
    // watches — a restricted instance adding its own observer on the same
    // node would be pure duplication, not a second real hook.
    if(this._pvMo){this._pvMo.disconnect();this._pvMo=null;}
    if(!_restricted&&window.MutationObserver){
      let _pv=null,_opts=null,_n=this,_g=0;
      while(_n&&_g++<12){
        const _tg=_n.tagName;
        if(_tg==='HUI-CARD-OPTIONS')_opts=_n;
        if(_tg==='HUI-PANEL-VIEW'||_tg==='HUI-VIEW'){_pv=_n;break;}
        _n=_n.parentElement||(_n.getRootNode&&_n.getRootNode()&&_n.getRootNode().host)||null;
      }
      if(!_pv&&this._pvWasFound&&!this._pvDegraded){this._pvDegraded=true;try{console.debug('[room-overlay-card] hui-panel-view/hui-view ancestor no longer resolves — edit-mode transition observer inactive (HA DOM change?)');}catch(_){}}
      if(_pv){
        this._pvWasFound=true;
        // SYNCHRONOUS handler — deliberately no requestAnimationFrame:
        // MutationObserver callbacks already run AFTER the mutating task
        // finished (the DOM is settled), and rAF never fires in background
        // tabs / during HA view transitions (verified live: the queued rAF
        // pin silently never ran). The pin early-outs when nothing changed.
        const mo=this._pvMo=new MutationObserver(function(){
          if(!self._rendered)return;
          self._requestPin('edit-transition');
          // the structure may have brought a NEW hui-card-options — adopt
          // its shadowRoot too (the actions bar mounts there, a separate
          // tree; re-observing an observed target is a cheap no-op)
          let o=null,m=self,gg=0;
          while(m&&gg++<12){if(m.tagName==='HUI-CARD-OPTIONS'){o=m;break;}m=m.parentElement||(m.getRootNode&&m.getRootNode()&&m.getRootNode().host)||null;}
          if(o&&o.shadowRoot)try{mo.observe(o.shadowRoot,{childList:true,subtree:true});}catch(_){}
        });
        if(_pv.shadowRoot)mo.observe(_pv.shadowRoot,{childList:true,subtree:true});
        mo.observe(_pv,{childList:true});
        if(_opts&&_opts.shadowRoot)mo.observe(_opts.shadowRoot,{childList:true,subtree:true});
      }
    }
  }

  // One-shot MutationObserver: on edit ENTER the hui-card-options actions bar
  // can mount AFTER our re-pin measured (editBar=0). Watch the wrapper's
  // shadowRoot until '.card-actions' exists, re-pin, disconnect. Event-driven,
  // self-terminating — no timers.
  _watchEditBar(){
    if(this._barMo){this._barMo.disconnect();this._barMo=null;}
    let node=this,guard=0,opts=null;
    while(node&&guard++<12){
      if(node.tagName==='HUI-CARD-OPTIONS'){opts=node;break;}
      node=node.parentElement||(node.getRootNode&&node.getRootNode()&&node.getRootNode().host)||null;
    }
    if(!opts||!opts.shadowRoot)return;
    if(opts.shadowRoot.querySelector('.card-actions'))return; // already there — measured by the caller
    const self=this;
    this._barMo=new MutationObserver(function(){
      if(opts.shadowRoot.querySelector('.card-actions')){
        self._barMo.disconnect();self._barMo=null;
        self._requestPin('edit-bar-mounted');
      }
    });
    this._barMo.observe(opts.shadowRoot,{childList:true,subtree:true});
  }

  // Viewport the layout profile is chosen from. The studio canvas (v6.41.0) renders the card in
  // a device frame and sets _rocVp to that frame's size; everywhere else it is the window.
  _vpW(){return this._rocVp?this._rocVp.w:(window.innerWidth||0);}
  _vpH(){return this._rocVp?this._rocVp.h:(window.innerHeight||0);}
  // Edit-mode position/draw changes leave the card here: to the studio when it hosts this card
  // (_rocSink), otherwise as the window event the HA editor relays to Home Assistant.
  _posOut(cfg){
    if(typeof this._rocSink==='function'){try{this._rocSink(cfg);}catch(e){console.warn('[room-overlay-card] studio update failed:',e);}return;}
    window.dispatchEvent(new CustomEvent('roc-pos-update',{detail:{config:cfg}}));
  }

  _onWinResize(){
    if(!this._config||!this._rendered)return;
    let p=rocProfile(this._config,this._vpW(),this._vpH());
    const c=this._roomCfg||this._config;
    if((c.test_mode??false)&&this._profFlipped)p=(p==='portrait')?'landscape':'portrait';
    if(p!==this._profile){this._rendered=false;this._render();return;}
    this._requestPin('window-resize');this._requestLayout();this._applyResizeStyles();
  }

  // Collected sections, cached by config object identity — _render() runs
  // on every room switch (see _switchRoom) but the collection only needs to
  // change when setConfig() actually assigns a new config.
  _getSections(cAll){
    if(this._secCfgRef===cAll)return this._secCache;
    this._secCfgRef=cAll;
    this._secCache=rocCollectSections(cAll);
    return this._secCache;
  }

  // ----- Cockpit sections: open/close + live tile state (v6.8.0) -----------
  // One panel open at a time (COCKPIT_PLAN.md D7); closing the view (room
  // switch) closes it too — see _switchRoom.
  _openSection(id){
    const secs=this._getSections(this._config);
    if(id===ROC_NS?!this._navStV:!secs.some(function(sx){return sx.def.id===id;}))return;
    if(this._secVisMap&&this._secVisMap[id]===false)return; // visible_template says hidden
    // remember what opened it (a launcher icon / tile) to hand focus back on close
    if(!this._sectionOpen){try{this._secReturnFocus=this.shadowRoot&&this.shadowRoot.activeElement||null;}catch(_){this._secReturnFocus=null;}}
    this._sectionOpen=id;
    this._applySectionOpenState();
    if(!this._secKeyHandler){
      const self=this;
      this._secKeyHandler=function(e){if(e.key==='Escape'&&self._sectionOpen)self._closeSection();};
      document.addEventListener('keydown',this._secKeyHandler);
    }
    const pEl=this._secPanelEls&&this._secPanelEls[id];
    if(pEl){const btn=pEl.querySelector('.roc-panel-close');if(btn)try{btn.focus();}catch(_){}}
    this._updateSectionTiles();
  }
  // The section an icon / zone under (x, y) opens with its tap_action, if any.
  _sectionLauncherAt(x,y){
    const sr=this.shadowRoot;
    if(!sr||typeof sr.elementsFromPoint!=='function')return null;
    const c=this._roomCfg||this._config||{};
    let els=[];try{els=sr.elementsFromPoint(x,y)||[];}catch(_){return null;}
    for(const el of els){
      const hit=el&&el.closest?el.closest('[data-ico],[data-z]'):null;
      if(!hit)continue;
      const item=hit.hasAttribute('data-ico')?(c.icons||[]).find(function(i){return i.id===hit.getAttribute('data-ico');}):(c.zones||[]).find(function(z){return z.id===hit.getAttribute('data-z');});
      const a=item&&item.tap_action?this._resolveAct(item.tap_action):null;
      if(a&&a.action==='open-section'&&a.section)return a.section;
    }
    return null;
  }
  _closeSection(){
    if(!this._sectionOpen)return;
    this._sectionOpen=null;
    this._applySectionOpenState();
    if(this._secKeyHandler){document.removeEventListener('keydown',this._secKeyHandler);this._secKeyHandler=null;}
    const rf=this._secReturnFocus;this._secReturnFocus=null;
    if(rf&&rf.isConnected&&typeof rf.focus==='function')try{rf.focus();}catch(_){}
  }
  _applySectionOpenState(){
    if(this._secPanelEls)for(const id in this._secPanelEls){
      const pEl=this._secPanelEls[id];if(pEl)pEl.classList.toggle('open',id===this._sectionOpen);
    }
    const backdropEl=this.shadowRoot&&this.shadowRoot.querySelector('[data-section-backdrop]');
    if(backdropEl)backdropEl.classList.toggle('open',!!this._sectionOpen);
    rocScPanel(this,this._sectionOpen===ROC_NS); // 8.8.0
  }
  // Patches live entity-derived tile content (state/value default, progress,
  // unavailable, active-state icon animation, header badge). Gated on a panel
  // actually being open — collection + skeleton already happened in _render(),
  // this only runs per hass tick while a user is looking at it (COCKPIT_PLAN.md
  // kap.4: "the panel body is built once per open, not per state tick").
  // `state`/`value` given as a `{{ }}` template are owned by the template
  // subscription in _setupTemplates() instead — left untouched here.
  _updateSectionTiles(){
    if(!this._sectionOpen||!this._hass)return;
    const id=this._sectionOpen;
    const sx=this._getSections(this._config).find(function(x){return x.def.id===id;});
    if(!sx)return;
    const s=this._hass.states;
    const self=this;
    const tileEls=(this._secTileEls&&this._secTileEls[id])||[];
    const tiles=(this._secResolvedTiles&&this._secResolvedTiles[id])||sx.tiles;
    let activeCount=0;
    tiles.forEach(function(entry,idx){
      const tileEl=tileEls[idx];if(!tileEl)return;
      const td=rocTileDef(entry);
      const st=td.entity?s[td.entity]:undefined;
      const known=!td.entity||!!st;
      tileEl.classList.toggle('unavailable',!known);
      const isActive=rocTileActive(td,st);
      if(isActive)activeCount++;
      tileEl.classList.toggle('is-active',isActive);
      const iconEl=tileEl.querySelector('[data-tile-icon]');
      if(iconEl){
        const anim=td.icon_animation;
        const animOn=anim&&anim!=='none'&&(td.active_state===undefined||isActive);
        iconEl.className='roc-tile-icon'+(animOn?(anim==='spin'?' tia-spin':anim==='pulse'?' tia-pulse':anim==='blink'?' tia-blink':''):'');
      }
      const isTpl=function(v){return typeof v==='string'&&v.indexOf('{{')>=0;};
      const stateEl=tileEl.querySelector('[data-tile-state]');
      if(stateEl&&!isTpl(td.state)){
        // v6.16.0: HA's own formatted state (translated, device-class aware)
        // instead of the raw machine string.
        const txt=td.state!==undefined?td.state:(st?rocFmtState(self._hass,st,{}):(td.entity?'—':''));
        let cls='roc-tile-state';
        // auto: only a RUNNING tile is coloured. Every other state stays
        // neutral — before v6.16.0 any non-active state was painted green
        // ("done"), so idle machines looked like good news. `state_class:
        // done` is still available explicitly.
        const sc=td.state_class===undefined||td.state_class==='auto'
          ?(isActive?'run':'')
          :td.state_class;
        if(sc==='run')cls+=' ts-run';else if(sc==='done')cls+=' ts-done';
        stateEl.className=cls;
        if(stateEl.textContent!==txt)stateEl.textContent=txt||'';
      }
      const valEl=tileEl.querySelector('[data-tile-value]');
      if(valEl&&!isTpl(td.value)){
        const v=td.value!==undefined?td.value:'';
        if(valEl.textContent!==v)valEl.textContent=v;
      }
      if(td.progress){
        const pEl=tileEl.querySelector('[data-tile-progress]');
        if(pEl){
          const pst=s[td.progress];
          const pv=pst?rocNumVal(pst.state):NaN;
          pEl.style.width=(isNaN(pv)?0:Math.max(0,Math.min(100,pv)))+'%';
          // v6.16.0: a tile with active_state shows its progress bar only
          // while it runs (an idle oven no longer shows a full blue bar);
          // `progress_always: true` keeps the old always-on bar.
          const pWrap=pEl.parentNode;
          if(pWrap)setSt(pWrap,'display',(td.active_state===undefined||td.progress_always||isActive)?'':'none');
        }
      }
      // Image tile overlays (v6.9.0, D3 scheme b) -- exactly the room overlay's
      // own condition/transform resolvers (resolveVal/tfResolve/_ovImg),
      // applied to the tile's own tiny stage. Not per global state tick: this
      // whole method already only runs while the panel is open.
      if(td.image&&Array.isArray(td.overlays)&&td.overlays.length){
        const ovEls=tileEl.querySelectorAll('.roc-tile-ov');
        td.overlays.forEach(function(ov,oi){
          const el=ovEls[oi];if(!el)return;
          const img=self._ovImg(ov);
          if(img){const bg="url('"+escUrl(img)+"')";if(el.style.backgroundImage!==bg)el.style.backgroundImage=bg;}
          const rawOp=(ov.conditions&&ov.conditions.opacity)?Number(resolveVal(ov.conditions.opacity,s,0)):1;
          if(rawOp>0&&ov.animation){el.style.animation='roc-'+ov.animation+' '+(ov.animation==='blink'?'1s step-end':'2s ease-in-out')+' infinite';el.style.opacity='';}
          else{el.style.animation='none';setSt(el,'opacity',String(rawOp));}
          const ovF=(ov.conditions&&ov.conditions.filter)?resolveVal(ov.conditions.filter,s,'none'):'none';
          setSt(el,'filter',ovF);
          if(ov.transform){
            const tfr=tfResolve(ov.transform,ov.transform.entity?s[ov.transform.entity]:null);
            if(tfr){
              setSt(el,'transform',tfr.transform||'');
              if(ov.transform.spin)setSt(el,'animation',tfr.animation==='none'?'none':tfr.animation);
            }
          }
        });
      }
    });
    const badgeEl=this._secBadgeEls&&this._secBadgeEls[id];
    if(badgeEl){
      const mode=sx.def.badge===undefined?'auto':sx.def.badge;
      const txt=mode==='none'?'':(activeCount>0?String(activeCount):'');
      if(badgeEl.textContent!==txt)badgeEl.textContent=txt;
    }
  }
  // `card:` source (D12: embed only, never render through) — same
  // getHelpers()/createCardElement path `elements` already uses, with the
  // direct-create fallback, and a legible notice if the custom element never
  // registered instead of a silently blank panel (kap.6 degradation rules).
  _mountSectionCards(secList,gen){
    this._secCardEls={};
    const self=this;
    for(const sx of secList){
      const d=sx.def;
      if(!d.card)continue;
      const host=this.shadowRoot.querySelector('[data-section-card="'+escSel(d.id)+'"]');
      if(!host)continue;
      const type=d.card.type;
      const tag=type&&type.indexOf('custom:')===0?type.slice(7):null;
      const secId=d.id;
      const mount=function(){
        const wrap=self._haCard(d.card,function(cardEl){
          if(self._renderGen!==gen)return; // stale render
          self._secCardEls[secId]=cardEl;
          if(self._hass)try{cardEl.hass=self._hass;}catch(_){}
        });
        if(wrap)host.replaceChildren(wrap);
      };
      if(tag&&!customElements.get(tag)){
        host.innerHTML='<div class="roc-panel-notice">Card <code>'+escA(type)+'</code> is not registered — is it installed?</div>';
        // its script may only be loading later than this card
        customElements.whenDefined(tag).then(function(){if(self._renderGen===gen)mount();});
        continue;
      }
      mount();
    }
  }


  // ----- Overview page (v6.30.0, OVERVIEW_PLAN.md) ---------------------------
  // One live-mini instance for room `ri`, mounted into `host` at a fixed
  // reference width. Shared by the nav strip (nav.live: full/custom) and the
  // overview grid's card tiles — one implementation (OVERVIEW_PLAN.md 1a.4).
  _mountMini(host,ri,wRef){
    const cAll=this._config,r=cAll.rooms&&cAll.rooms[ri];
    try{
      const mc=document.createElement('room-overlay-card');
      // Scaled down with transform:scale() to fit the thumbnail. transform
      // is paint-only — it never affects offsetWidth/offsetHeight, which is
      // exactly what _layoutStage() now measures with (see its comment) —
      // so nothing inside the mini ever sees a shrunk box to mis-size
      // itself against, regardless of the applied scale.
      mc.style.cssText='display:block;position:absolute;top:0;left:0;width:'+wRef+'px;transform-origin:top left;';
      // Connect to the document BEFORE setConfig/hass: several layout
      // reads happen synchronously on the first render/update pass
      // (_layoutFitWrap/_layoutStage, and — the one that actually bit a
      // live day_night blind — the gauge fill's el.offsetHeight slat
      // measurement). offsetHeight/getBoundingClientRect always read 0
      // on a still-disconnected element, so day_night's `if(_perDN>0)`
      // guard silently skipped setting any fill at all on first paint.
      // A later IntersectionObserver-triggered _update() can self-heal
      // plain percentage-fill gauges, but there's no reason to rely on
      // that race at all — just connect first.
      host.appendChild(mc);
      mc.setConfig(rocBuildMiniConfig(cAll,ri));
      mc._roomIdx=ri;
      if(this._hass)try{mc.hass=this._hass;}catch(_){}
      return{el:mc,host:host,widthRef:wRef};
    }catch(e){console.warn('[room-overlay-card] nav.live mini mount failed for room '+((r&&r.id)||ri)+':',e);return null;}
  }

  // One info chip (nav.chips / a room's chips:) into `chipCont` — the nav
  // thumbnail's own builder, also used by overview tiles (O11). Registered in
  // _navChipEls, so _updateNav() formats it with the shared value formatter.
  _navChipInto(chipCont,chCfg,r){
    const span=document.createElement('span');
    // Optional pill styling per chip
    let _cs='pointer-events:none;';
    if(chCfg.background)_cs+='background:'+chCfg.background+';';
    if(chCfg.border_radius)_cs+='border-radius:'+chCfg.border_radius+';';
    if(chCfg.padding)_cs+='padding:'+chCfg.padding+';';
    if(chCfg.font_size)_cs+='font-size:'+chCfg.font_size+';';
    if(chCfg.border)_cs+='border:'+chCfg.border+';';
    span.style.cssText=_cs;
    span.className='roc-navchip'; // v6.16.0 default pill (token colours); any inline chip style above still wins
    chipCont.appendChild(span);
    this._navChipEls.push({el:span,cfg:chCfg,entity:String(chCfg.entity||'').replace(/\{room\}/g,r.id||'')});
  }

  // Thumbnail painting for nav.live off/composite — filter (brightness model,
  // filter_conditions) and, for composite, the stacked active overlay images.
  // Shared by nav thumbnails and overview tiles; `mode` is that strip's live tier.
  _paintThumb(tEl,r,ri,mode){
    const s=this._hass.states;
    const _live=mode==='composite'; // composite draws its own base+overlay stack on tEl, filtered here
    const _liveReal=mode==='full'||mode==='custom'; // real mounted mini instances — they
    // apply their own brightness_model/filter_conditions internally (same code path as the main card);
    // a CSS filter set on the WRAPPER (tEl) would stack on top of the mini's own already-correct
    // per-layer filter, double-exposing/double-dimming it. So the wrapper must stay filter-free here.
    let tf='';
    if(!_liveReal){
      if(_live){const bf=bmFilter(r.brightness_model,s,this._navBmSorted[ri]);if(bf&&bf!=='none')tf=bf;}
      if(!tf&&r.filter_conditions?.length){const f=resolveFilter(r.filter_conditions,s);if(f&&f!=='none')tf=f;}
    }
    setSt(tEl,'filter',tf);
    if(!_live)return;
    // Conditional base image (mirror of the main card's logic)
    let base=r.base_image||'';
    if(r.base_image_conditions?.length&&!r.base_camera){
      for(const bc of r.base_image_conditions){
        if(bc.condition===undefined){if(bc.image)base=bc.image;continue;}
        if(evalCond(bc.condition,s)){if(bc.image)base=bc.image;break;}
      }
    }
    // Active overlays, top-most first (CSS: first background layer is on top)
    const stack=[];
    (r.overlays||[]).forEach((ov,oi)=>{
      if(ov.group||ov.visible_template!==undefined)return;
      if(rocHasVis(ov)&&!rocVisOk(ov,s))return;
      const op=ov.conditions?.opacity?Number(resolveVal(ov.conditions.opacity,s,0)):1;
      if(!(op>0))return;
      const img=this._ovImg(ov);
      if(img)stack.push({img:img,z:ov.z_index??oi+1});
    });
    stack.sort(function(a,b){return a.z-b.z;});stack.reverse();
    // v6.25.0: HQ-resampled copies sized to the thumb (measured once per thumb element)
    if(!tEl._rocHqBox&&tEl.offsetWidth){const _d=window.devicePixelRatio||1;tEl._rocHqBox={w:tEl.offsetWidth*_d,h:tEl.offsetHeight*_d};}
    const _hb=tEl._rocHqBox,_self=this;
    const _hqT=function(u){return _hb?rocHqUrl(u,_hb.w,_hb.h,function(){clearTimeout(_self._hqNavT);_self._hqNavT=setTimeout(function(){if(_self.isConnected)_self._updateNav();},60);}):u;};
    const bgs=stack.map(function(o){return'url(\''+escUrl(_hqT(o.img))+'\')';});
    if(base)bgs.push('url(\''+escUrl(_hqT(base))+'\')');
    const bgStr=bgs.join(',');
    if(tEl._rocBg!==bgStr){tEl._rocBg=bgStr;tEl.style.backgroundImage=bgStr;}
  }

  // Overview markup for the active profile. Returns {html, meta}; meta drives
  // _ovWire() (mounting, listeners) and the dock's synthetic launcher icons.
  _ovBuild(cAll,ov,prof){
    const hass=this._hass;
    const P=function(v,d){return rocOvPV(v,prof,d);};
    const g=ov.grid||{};
    const style=P(g.style,'card')==='row'?'row':'card';
    const live=rocOvLive(cAll,ov,style);
    const whole=style==='card'&&rocOvWhole(ov),under=whole&&rocOvLabels(ov,prof)==='under',climates=whole?rocOvClimates(cAll):null; // 8.4.0
    const cols=style==='row'?1:Math.max(1,Math.min(12,parseInt(P(g.columns,prof==='portrait'?2:3),10)||1));
    const chipsMax=P(g.chips_max,prof==='portrait'?3:4);
    const showInfo=g.info!==false;
    const namesOn=g.names!==false; // v6.31.0: grid.names: false hides every tile's name; overview_tile.show_name overrides per room
    const meta={prof:prof,style:style,live:live,tiles:[],pills:[],cards:[],dockIcons:[]};
    const show=function(media){
      if(!media||media==='all')return true;
      if(media==='mobile'||media==='portrait')return prof==='portrait';
      if(media==='desktop'||media==='landscape')return prof==='landscape';
      return String(media).split(',').map(function(x){return x.trim();}).indexOf(prof)>=0;
    };
    // --- header ---
    let hdHtml='';
    const hd=ov.header;
    if(hd&&typeof hd==='object'){
      const fixedH=hd.height&&hd.height!=='auto';
      let inner='';
      (Array.isArray(hd.items)?hd.items:[]).forEach(function(it,i){
        const k=rocOvHdKind(it);
        if(!k||(it.media&&!show(it.media)))return;
        const w=it.width;
        const hcss=fixedH?'height:100%;':'';
        if(k==='pill'){
          const p=it.pill||{};
          const tap=p.tap_action!==undefined?p.tap_action:(p.entity?{action:'more-info',entity:p.entity}:null);
          const hold=p.hold_action!==undefined?p.hold_action:null;
          inner+='<div class="roc-ovp" data-ovp="'+i+'"'+(tap||hold?' data-tap tabindex="0" role="button"':'')+' style="'+escA(''+(w?'flex:none;width:'+(w)+';':'flex:none;')+(p.color?'color:'+(p.color)+';':'')+'')+'">'
            +(p.icon?'<ha-icon icon="'+escA(p.icon)+'"></ha-icon>':'')+'<span data-ovp-v>'+escA(p.text!=null?p.text:'')+'</span></div>';
          meta.pills.push({i:i,def:p,tap:tap,hold:hold});
        }else if(k==='nav_cards'){
          ((cAll.nav&&cAll.nav.cards)||[]).forEach(function(cc,ci){
            const cfg=cc&&cc.card?cc.card:cc;
            if(!cfg||!cfg.type)return;
            const cw=(cc&&cc.width)||w;
            inner+='<div class="roc-ov-hdi'+(cw?'':' roc-ov-grow')+'" data-ovc-card="hd'+i+'_'+ci+'" style="'+escA(''+(cw?'flex:none;width:'+(cw)+';':'')+hcss+'')+'"></div>';
            meta.cards.push({key:'hd'+i+'_'+ci,cfg:cfg});
          });
        }else{
          let cfg=it.card;
          if(!cfg){cfg=Object.assign({},it);delete cfg.width;delete cfg.media;}
          if(!cfg||!cfg.type)return;
          inner+='<div class="roc-ov-hdi'+(w?'':' roc-ov-grow')+'" data-ovc-card="hd'+i+'" style="'+escA(''+(w?'flex:none;width:'+(w)+';':'')+hcss+'')+'"></div>';
          meta.cards.push({key:'hd'+i,cfg:cfg});
        }
      });
      if(inner)hdHtml='<div class="roc-ov-hd" style="'+escA(''+(fixedH?'height:'+(hd.height)+';':'')+'')+'">'+inner+'</div>';
    }
    // --- left / right card columns ---
    const side=function(key,area){
      const sd=ov[key];
      if(!sd||typeof sd!=='object')return null;
      const pp=prof==='portrait'?(sd.portrait||'top'):'';
      if(pp==='hidden')return null;
      let inner='';
      (Array.isArray(sd.cards)?sd.cards:[]).forEach(function(cc,ci){
        if(!show(cc&&cc.media))return;
        const cfg=cc&&cc.card?cc.card:cc;
        if(!cfg||!cfg.type)return;
        inner+='<div data-ovc-card="'+key+ci+'" style="'+escA(''+(cc&&cc.height?'height:'+(cc.height)+';':'')+'')+'"></div>';
        meta.cards.push({key:key+ci,cfg:cfg});
      });
      if(!inner)return null;
      return{inner:inner,html:'<div class="roc-ov-side roc-ov-'+key+'" style="'+escA('grid-area:'+area+';')+'">'+inner+'</div>',width:sd.width||'28%',pp:pp};
    };
    let L=side('left','lt');const R=side('right','rt');
    // --- room grid ---
    const rooms=rocOvRooms(cAll,ov,prof);
    const lead=prof!=='portrait'&&rocOvWhole(ov)&&!(parseInt(rocOvPV((ov.grid||{}).columns,prof,0),10)>0); // 8.7.1: landscape, whole photos
    const here=(prof==='portrait'||lead)&&style==='card'&&rooms.length>1&&rocHereOn(this)?rocHereStart(this,rooms,lead):null;if(here===null)rocHereStop(this,true); // 8.7.0
    const real=live==='full'||live==='custom';
    // 8.9.0: with your room in its own big place, that one shows all its buttons and the others the first three
    const chipsFew=here!==null&&P(g.chips_max,'')===''?3:chipsMax,chipsAll=here!==null&&!(parseInt(chipsFew,10)<=0)?Math.max(ROC_OV_CHIPS_ALL,parseInt(chipsFew,10)||0):chipsMax;
    const sig=rocSigCfg(ov.signals); // v6.48.0 cross-room signals (opt-in)
    meta.sig=sig;
    let tilesHtml='',meHtml='';
    rooms.forEach(function(ri){
      const r=cAll.rooms[ri];
      const t=r.overview_tile||{};
      const name=t.name||r.name||r.id||('Room '+(ri+1));
      const f=rocOvTileFocus(cAll,ri,ov,prof);
      const chips=rocOvChips(cAll,ri,chipsAll),many=here!==null&&chips.length>3;
      const base=roomMerge(cAll,ri).base_image||'';
      const phStyle='--roc-ov-focus:'+Math.round(f.x*100)+'% '+Math.round(f.y*100)+'%;'+((real||live==='composite'||!base)?'':'background-image:url(\''+escA(escUrl(base))+'\');');
      const chipsHtml=chips.map(function(ch,k){
        const ic=rocOvChipIcon(ch,hass);
        return'<button type="button" class="roc-ovc'+(k>=chipsFew?' more':'')+'" data-ovchip="'+ri+':'+k+'" aria-pressed="false" aria-label="'+escA(ch.name||ch.entities[0]||ic)+'"><ha-icon icon="'+escA(ic)+'"></ha-icon></button>';
      }).join('');
      const tile='<div class="roc-ovt roc-ovt-'+style+'" data-ovt="'+ri+'" tabindex="0" role="button" aria-label="'+escA(name)+'">'
        +'<div class="roc-ovt-ph" data-ovt-ph="'+ri+'" style="'+escA(''+phStyle+'')+'">'+(real?'<div class="roc-ovt-mini" data-ovt-mini="'+ri+'"></div>':'')+'</div>'
        +(under?'<div class="roc-ovt-bar'+(many?' many':'')+'">':'<div class="roc-ovt-top">')+((t.show_name!==undefined?t.show_name!==false:namesOn)?'<div class="roc-ovt-name">'+escA(name)+'</div>':'<span></span>')+(showInfo?'<div class="roc-ovt-info" data-ovt-info="'+ri+'"></div>':'')+(under?'':'</div>')
        +(chipsHtml?'<div class="roc-ovt-chips'+(many?' many':'')+'">'+chipsHtml+'</div>':'')+(under?'</div>':'')
        +(sig?'<div class="roc-ovt-sig" data-ovt-sig="'+ri+'"></div>':'')
        +'</div>';
      if(ri===here&&lead)tilesHtml=tile+tilesHtml;else if(ri===here)meHtml='<div class="roc-ov-me" data-ov-me>'+tile+'</div>';else tilesHtml+=tile;
      meta.tiles.push({ri:ri,chips:chips,focus:f,real:real,climate:climates&&climates[String(r.id)]||''});
    });
    if(!rooms.length)tilesHtml='<div class="roc-ov-empty">Rooms appear here — add a room in Rooms &amp; menu.</div>';
    const fill=prof==='landscape'&&style==='card'&&g.fill!==false&&!whole;
    const gridHtml='<div class="roc-ov-grid'+(fill?' roc-ov-fill':'')+(whole?' roc-ov-whole':'')+(under?' roc-ov-under':'')+'" data-ov-grid'+(here!==null&&here>=0&&lead?' data-ov-lead':'')+' style="'+escA('--roc-ov-cols:'+cols+';'+(g.gap?'gap:'+(g.gap)+';':'')+(g.min_height?'--roc-ov-minh:'+(g.min_height)+';':'')+(g.aspect_ratio?'--roc-ov-aspect:'+(g.aspect_ratio)+';':'')+'')+'">'+tilesHtml+'</div>';
    // --- dock: one launcher per section, rendered by the icon pipeline ---
    let dockHtml='';
    const dk=ov.dock;
    if(dk&&typeof dk==='object'){
      const all=this._getSections(cAll).map(function(sx){return sx.def;});
      const list=Array.isArray(dk.sections)?dk.sections.map(function(id){return all.find(function(d){return d.id===id;});}).filter(Boolean):all;
      const isz=dk.size||'24px',lab=dk.labels===true; // 8.4.0: launchers with their names
      const lb=function(t){return lab?'<span class="lb">'+escA(t)+'</span>':'';};
      // 7.9.0: the floor plan's panels (house heating, cleaning, lights), opened straight from the dock
      const _ovL=rocOvLenses(cAll,dk),_lang=rocHcLang(this._hass);
      _ovL.forEach(function(l){
        const id='__ovlens_'+l,ic=ROC_LENSES[l].icon,ttl=rocOvLensName(_lang,l);
        meta.dockIcons.push({id:id,icon:ic,size:isz,chip:true,tap_action:rocOvLensAction(l),_ovDock:true,_ovLens:l});
        dockHtml+='<div class="ico ico-chip" data-ico="'+escA(id)+'" tabindex="0" role="button" aria-label="'+escA(ttl)+'" title="'+escA(ttl)+'" style="position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent;display:flex;align-items:center;justify-content:center;border-radius:50%;padding:9px;box-sizing:content-box;">'
          +rocLensIconHtml(id,ic,isz)+lb(ttl)
          +'<span class="ico-ring" data-ico-ring></span><span class="ico-badge" data-ico-badge></span></div>';
      });
      if(dockHtml&&list.length)dockHtml+='<span class="roc-ov-sep" aria-hidden="true"></span>';
      list.forEach(function(d){
        const id='__ovdock_'+d.id,ic=d.icon||'mdi:view-dashboard',ttl=d.title||d.id;
        meta.dockIcons.push({id:id,icon:ic,size:isz,chip:true,tap_action:{action:'open-section',section:d.id},_ovDock:true});
        dockHtml+='<div class="ico ico-chip" data-ico="'+escA(id)+'" tabindex="0" role="button" aria-label="'+escA(ttl)+'" title="'+escA(ttl)+'" style="position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent;display:flex;align-items:center;justify-content:center;border-radius:50%;padding:9px;box-sizing:content-box;">'
          +'<ha-icon data-icoicon="'+escA(id)+'" icon="'+escA(ic)+'" style="'+escA('--mdc-icon-size:'+(isz)+';width:'+(isz)+';height:'+(isz)+';display:flex;color:var(--roc-icon-color,#fff);pointer-events:none;position:relative;z-index:2;')+'"></ha-icon>'+lb(ttl)
          +'<span class="ico-ring" data-ico-ring></span><span class="ico-badge" data-ico-badge></span></div>';
      });
      if(dockHtml)dockHtml='<div class="roc-ov-dock'+(lab?' lab':'')+'">'+dockHtml+'</div>';
    }
    // --- 8.4.0: the weather, the status rows and (landscape) the dock in the left column ---
    meta.whole=whole;meta.wx=rocOvWxCfg(ov,hass);meta.rows=rocOvRows(ov);
    // 8.7.0: on a phone a row with a picture is wide, and one tile beside the weather stands for the other rows
    meta.pics=prof==='portrait'?rocOvPics(cAll,meta.rows):[];this._ovPics=meta.pics;this._ovPair=meta.pics.length>0&&meta.rows.length>meta.pics.length;
    meta.mpics=prof==='portrait'?meta.pics:rocOvPics(cAll,meta.rows); // 8.8.0: the pictures of the column in landscape too
    const sideDock=prof==='landscape'&&dk&&dk.place==='side'&&dockHtml;
    let autoW=false;
    if(meta.wx||meta.rows.length||sideDock){
      const inner=(meta.pics.length?rocOvPairHtml(rocOvWxHtml(meta.wx),this._ovPair):rocOvWxHtml(meta.wx))+rocOvStatusHtml(meta.rows,prof==='portrait'?meta.pics:meta.mpics,prof!=='portrait')+(L?L.inner:'')+(sideDock?dockHtml:'');
      if(sideDock)dockHtml='';
      const wd=ov.left&&typeof ov.left==='object'&&ov.left.width;
      autoW=prof==='landscape'&&whole&&(!wd||wd==='auto');
      L={html:'<div class="roc-ov-side roc-ov-left roc-ov2" style="grid-area:lt;">'+inner+'</div>',width:wd&&wd!=='auto'?wd:(whole?'minmax(0,1fr)':'28%'),pp:'top'};
    }
    // --- region grid (OVERVIEW_PLAN.md §3): absent regions get no track ---
    const areas=[],cols2=[],rows=[];
    if(prof==='landscape'){
      const mid=[];
      if(L){mid.push('lt');cols2.push(escA(L.width));}
      mid.push('gr');cols2.push('minmax(0,1fr)');
      if(R){mid.push('rt');cols2.push(escA(R.width));}
      const span=function(a){return mid.map(function(){return a;}).join(' ');};
      if(hdHtml){areas.push(span('hd'));rows.push('auto');}
      areas.push(mid.join(' '));rows.push('minmax(0,1fr)');
      if(dockHtml){areas.push(span('dk'));rows.push('auto');}
    }else{
      cols2.push('minmax(0,1fr)');
      if(hdHtml){areas.push('hd');rows.push('auto');}
      if(L&&L.pp==='top'){areas.push('lt');rows.push('auto');}
      if(R&&R.pp==='top'){areas.push('rt');rows.push('auto');}
      if(meHtml){areas.push('me');rows.push('auto');}
      areas.push('gr');rows.push('minmax(0,1fr)');
      if(L&&L.pp==='bottom'){areas.push('lt');rows.push('auto');}
      if(R&&R.pp==='bottom'){areas.push('rt');rows.push('auto');}
      if(dockHtml){areas.push('dk');rows.push('auto');}
    }
    const html='<div class="roc-ov roc-ov-'+style+(prof==='portrait'?' roc-ov-pm':'')+(whole?' roc-ov-w':'')+'" data-ov-root'+(autoW?' data-ov-auto':'')+' style="'+escA('grid-template-areas:'+areas.map(function(a){return'\''+a+'\'';}).join(' ')+';grid-template-columns:'+cols2.join(' ')+';grid-template-rows:'+rows.join(' ')+';'+(ov.gap?'--roc-ov-gap:'+(ov.gap)+';':'')+(ov.padding!==undefined?'--roc-ov-pad:'+(ov.padding)+';':'')+'')+'">'
      +hdHtml+(L?L.html:'')+meHtml+gridHtml+(R?R.html:'')+dockHtml+'</div>';
    return{html:html,meta:meta};
  }

  // Mount cards / minis and wire listeners for the markup _ovBuild() produced.
  _ovWire(meta,gen){
    const self=this,sr=this.shadowRoot,cAll=this._config;
    this._ovTiles=[];this._ovPills=[];this._ovCardEls=[];this._ovThumbs=[];this._ovMiniEls={};
    this._ovSig=meta.sig?{cfg:meta.sig,persons:rocSigPersons(meta.sig.presence,this._roomEntityId()),anyvac:this._sigAnyvac(null)}:null;
    if(this._ovMiniRo){this._ovMiniRo.disconnect();this._ovMiniRo=null;}
    rocOvDrop2(this);rocOvWire2(this,meta); // 8.4.0: before the minis mount — they need the tiles' sizes
    meta.cards.forEach(function(m){
      const host=sr.querySelector('[data-ovc-card="'+m.key+'"]');if(!host)return;
      const w=self._haCard(m.cfg,function(el){
        if(self._renderGen!==gen)return; // a newer render replaced this DOM
        self._ovCardEls.push(el);
        if(self._hass)try{el.hass=self._hass;}catch(_){}
      });
      if(w)host.appendChild(w);
    });
    meta.pills.forEach(function(p){
      const el=sr.querySelector('[data-ovp="'+p.i+'"]');if(!el)return;
      self._ovPills.push({el:el,valEl:el.querySelector('[data-ovp-v]'),def:p.def});
      if(p.tap||p.hold||p.def.double_tap_action)self._addZoneListeners(el,p.tap,p.hold,p.def.double_tap_action,p.def.hold_delay,p.def.entity);
    });
    const ovRoom=cAll.rooms[this._roomIdx]||{};
    const ov=rocOvCfg(cAll,this._roomIdx)||{};
    const wr=ov.grid&&ov.grid.width_ref;
    const wAuto=!(Number(wr)>0);
    const navRef=(cAll.nav&&cAll.nav.mini&&Number(cAll.nav.mini.width_ref))||480;
    const navCfg=cAll.nav||{};
    meta.tiles.forEach(function(t){
      const el=sr.querySelector('[data-ovt="'+t.ri+'"]');if(!el)return;
      const r=cAll.rooms[t.ri];
      const tc=r.overview_tile||{};
      self._addZoneListeners(el,{action:'switch-room',room:r.id||r.name},tc.hold_action||null,tc.double_tap_action||null,tc.hold_delay);
      const rec={ri:t.ri,el:el,chips:[],sigEl:meta.sig?el.querySelector('[data-ovt-sig="'+t.ri+'"]'):null,sigKey:''};
      t.chips.forEach(function(ch,k){
        const b=el.querySelector('[data-ovchip="'+t.ri+':'+k+'"]');if(!b)return;
        rec.chips.push({el:b,def:ch});
        if(ch.tap_action||ch.hold_action)self._addZoneListeners(b,ch.tap_action,ch.hold_action,null,null,(ch.entities||[])[0]);
      });
      const info=sr.querySelector('[data-ovt-info="'+t.ri+'"]');
      if(info)(r.chips||navCfg.chips||[]).slice(0,3).forEach(function(chCfg){if(chCfg)self._navChipInto(info,chCfg,r);});
      if(info&&t.climate){rec.climate=t.climate;rec.tgt=document.createElement('span');rec.tgt.className='roc-ovt-tgt';info.appendChild(rec.tgt);} // 8.4.0
      const ph=sr.querySelector('[data-ovt-ph="'+t.ri+'"]');
      if(t.real){
        const host=sr.querySelector('[data-ovt-mini="'+t.ri+'"]');
        if(host){
          let wRef=wAuto?(host.clientWidth||0):Number(wr);
          wRef=wRef>0?(wAuto?Math.max(160,Math.ceil(wRef/40)*40):wRef):navRef;
          const m=self._mountMini(host,t.ri,wRef);
          if(m){m.thumb=host;m.focus=t.focus;m.auto=wAuto;self._ovMiniEls[t.ri]=m;}
        }
      }else if(ph)self._ovThumbs.push({el:ph,ri:t.ri,mode:meta.live});
      self._ovTiles.push(rec);
    });
    (meta.mpics||[]).forEach(function(i){ // 8.7.0: the picture of a status row: the room it names, live, like a thumbnail
      const host=sr.querySelector('[data-ovs-pic="'+i+'"]'),ri=rocOvPicRoom(cAll,meta.rows[i]);if(!host||ri<0)return;
      const tc=cAll.rooms[ri].overview_tile,m=self._mountMini(host,ri,Math.max(160,Math.ceil((host.clientWidth||0)/40)*40));
      if(m){m.thumb=host;m.focus=rocOvFocus(tc&&tc.focus);m.auto=true;self._ovMiniEls['p'+i]=m;}
    });
    if(window.ResizeObserver&&Object.keys(this._ovMiniEls).length){
      const map=this._ovMiniEls;
      this._ovMiniRo=new ResizeObserver(function(entries){
        for(const en of entries)for(const k in map){const m=map[k];if(m&&(m.thumb===en.target||m.el===en.target))self._ovFit(m);}
      });
      for(const k in map){this._ovMiniRo.observe(map[k].thumb);this._ovMiniRo.observe(map[k].el);}
    }
    const gridEl=sr.querySelector('[data-ov-grid]');
    if(gridEl){
      if(this._ovScroll)gridEl.scrollTop=this._ovScroll;
      gridEl.addEventListener('scroll',function(){self._ovScroll=gridEl.scrollTop;},{passive:true});
    }
    void ovRoom;
  }

  // Cover-fit a tile's live mini (focus = object-position). With width_ref:
  // auto the mini is re-laid-out at the width the tile really needs, in 40 px
  // steps, so a big tile is never an upscaled 480 px render (O13).
  _ovFit(m){
    const w=m.thumb.clientWidth||0,h=m.thumb.clientHeight||0;
    let mh=m.el.offsetHeight||0;
    if(m.auto&&w>0){
      const need=mh>0?Math.max(w,h*(m.widthRef/mh)):w;
      const want=Math.max(160,Math.ceil(need/40)*40);
      if(Math.abs(want-m.widthRef)>=40){
        if(mh>0)mh=mh*want/m.widthRef;
        m.widthRef=want;m.el.style.width=want+'px';
      }
    }
    let sc=w>0?w/m.widthRef:0,tx=0,ty=0;
    if(sc>0&&mh>0){sc=Math.max(sc,h/mh);tx=(w-m.widthRef*sc)*m.focus.x;ty=(h-mh*sc)*m.focus.y;}
    m.el.style.transform=sc>0?('translate('+tx.toFixed(2)+'px,'+ty.toFixed(2)+'px) scale('+sc+')'):'';
    m.el._miniScale=sc;
    if(sc>0&&m.el._hqRefresh)m.el._hqRefresh();
  }

  _updateOverview(s){
    rocOvStatusPaint(this);rocOvWxPaint(this); // 8.4.0
    rocHereTick(this); // 8.7.0
    for(const t of(this._ovTiles||[])){
      let any=false;
      for(const ch of t.chips){
        const on=rocOvChipActive(ch.def,s);
        const ents=ch.def.entities||[];
        const na=ents.length>0&&ents.every(function(id){return!s[id]||s[id].state==='unavailable';});
        if(on)any=true;
        ch.el.classList.toggle('on',on);
        ch.el.classList.toggle('na',na);
        const ap=on?'true':'false';
        if(ch.el.getAttribute('aria-pressed')!==ap)ch.el.setAttribute('aria-pressed',ap);
      }
      t.el.classList.toggle('roc-ovt-on',any);
      if(t.tgt){const m=rocHcModel(s[t.climate]),l=rocHcLang(this._hass),x=m.on&&isFinite(m.target)?rocO2T(l,'target',{t:rocO2Deg(l,m.target)}):'';if(t.tgt.textContent!==x)t.tgt.textContent=x;}
    }
    const sg=this._ovSig;
    if(sg){
      const cAll=this._config,cf=sg.cfg;
      const X=rocRoomSignals(cAll,s,{persons:sg.persons,anyvac:sg.anyvac,sections:cf.attention?this._getSections(cAll):[],presence:cf.presence!==false,attention:cf.attention,vacuum:cf.vacuum});
      for(const t of(this._ovTiles||[])){
        const x=X[t.ri];if(!x)continue;
        t.el.classList.toggle('roc-ovt-here',x.here.length>0);
        if(!t.sigEl)continue;
        const h=rocSigBadges(x);
        if(h!==t.sigKey){t.sigKey=h;t.sigEl.innerHTML=h;}
      }
    }
    for(const p of(this._ovPills||[])){
      const d=p.def;
      if(d.template||!d.entity||!p.valEl)continue;
      const st=s[d.entity];
      const txt=st?rocFmtState(this._hass,st,d):'—';
      if(p.valEl.textContent!==txt)p.valEl.textContent=txt;
    }
  }

  // ----- Floor plan page (v6.47.0) ----------------------------------------------
  // Mounts the renderer into [data-fp-root]. Synchronous when the renderer file is already loaded
  // (every render after the first), so the zoom transitions can measure the plan right away.
  _fpMount(gen){
    const sr=this.shadowRoot,host=sr&&sr.querySelector('[data-fp-root]');
    if(!host){this._fpDrop();return;}
    const self=this,cAll=this._config,def=rocFpCfg(cAll,this._roomIdx)||{};
    const go=function(F){
      if(gen!==self._renderGen||!sr.contains(host))return; // not isConnected: HA may render before attaching the card
      self._fpDrop();
      host.innerHTML='';
      try{
        self._fpInst=F.mount(host,{cfg:def,cAll:cAll,hass:self._hass,profile:self._profile||'landscape',lang:rocHcLang(self._hass),studio:!!cAll._roc_studio,
          lens:rocFpLensCur(self,def), // 7.3.0
          interactive:!(cAll._roc_studio&&cAll.test_mode), // the studio's Arrange mode edits the plan instead
          // 7.4.1: without the pointer event — _exec stops its propagation, and a pointerup that never
          // reached the wrap left the room swipe armed: the next mouse move dragged the card to
          // another room (a tap that opens a controller does not re-render the card)
          exec:function(a){self._exec(a,null);},
          // v6.48.0 cross-room signals: who is where, attention per card room, AnyVac vacuums
          persons:rocSigPersons(def.presence,self._roomEntityId()),
          anyvac:function(){return self._sigAnyvac(def);},
          clean:rocCleanHooks(self,def), // 7.8.0: cleaning without AnyVac (plain vacuums, HA areas)
          attention:function(){return rocRoomSignals(cAll,(self._hass&&self._hass.states)||{},{sections:self._fpSections(def,cAll),presence:false,vacuum:false});},
          roomMatch:function(v){return roomMatch(cAll,v);},
          onRender:function(v){if(typeof self._rocFpSink==='function')try{self._rocFpSink(v);}catch(_){}}});
        if(self._fpInst&&self._fpInst.setFocus)self._fpInst.setFocus(self._heat?self._heat.entity:(self._lc?self._lc.ents[0]:'')); // 7.3.0: the room whose controller is open
      }catch(e){console.warn('[room-overlay-card] floor plan:',e);host.innerHTML='<div class="roc-fp-msg">'+escA(e&&e.message||String(e))+'</div>';}
    };
    const C=customElements.get('room-overlay-card');
    if(C&&C._rocFloorplan){go(C._rocFloorplan);return;}
    rocLoadFloorplan().then(go,function(e){if(gen===self._renderGen&&sr.contains(host))host.innerHTML='<div class="roc-fp-msg">'+escA(e&&e.message||String(e))+'</div>';});
  }
  // AnyVac map sensors (v6.48.0): the plan's own source first, then every other map; scanned once
  // per render (a new sensor shows after the next config change or reload).
  _sigAnyvac(def){
    if(this._sigAvGen!==this._renderGen||!this._sigAv){
      const st=(this._hass&&this._hass.states)||null;
      if(!st)return[];
      this._sigAvGen=this._renderGen;this._sigAv=rocAnyvacIds(st);
    }
    const src=def&&def.source&&def.source.anyvac?String(def.source.anyvac):'';
    let l=src&&this._sigAv.indexOf(src)>0?[src].concat(this._sigAv.filter(function(x){return x!==src;})):this._sigAv;
    // v6.50.0: the plan's own list of vacuums (floorplan.vacuums) — the view filters by it too.
    // 7.0.0-beta.3: the listed ones as they are, not only those found at the last render — a map
    // sensor that loads later (after a restart of HA or AnyVac) is watched and drawn, too.
    if(def&&Array.isArray(def.vacuums)){const want=def.vacuums.map(function(x){return x&&typeof x==='object'?x.entity:x;}).filter(function(x,i,a){return typeof x==='string'&&x&&x.indexOf('vacuum.')!==0&&a.indexOf(x)===i;});return want;} // 7.8.0: vacuum.* entries are plain vacuums (rocPlainVacs), not AnyVac maps
    return l;
  }
  // The sections whose running tiles mark a room on the plan (floorplan.attention_sections, v6.50.0)
  _fpSections(def,cAll){
    const all=this._getSections(cAll),only=def&&Array.isArray(def.attention_sections)?def.attention_sections.map(String):null;
    return only?all.filter(function(x){return x&&x.def&&only.indexOf(String(x.def.id))>=0;}):all;
  }
  // Stops the old view's observers. Its SVG stays where it is: a zoom out of the plan freezes the
  // old page on screen while the room grows over it.
  _fpDrop(){
    const v=this._fpInst;this._fpInst=null;
    if(v)try{v.destroy();}catch(_){}
  }
  // The box of card room idx on the plan, relative to the card (null if it is not on the plan).
  _fpRoomRect(idx,card){
    const v=this._fpInst;if(!v)return null;
    if(!(v.W>2))v.render();
    const k=v.roomForCardRoom(idx);if(k<0)return null;
    const r=v.roomRect(k);if(!r||!(r.width>0&&r.height>0))return null;
    const cEl=card||(this.shadowRoot&&this.shadowRoot.querySelector('ha-card'));if(!cEl)return null;
    const cr=cEl.getBoundingClientRect();
    return{x:r.left-cr.left,y:r.top-cr.top,w:r.width,h:r.height};
  }

  _dropNavStash(){
    const st=this._navStash;this._navStash=null;
    if(st&&st.ro)try{st.ro.disconnect();}catch(_){}
  }

  // ----- Overview ↔ room transition (O14, OVERVIEW_PLAN.md §4a) ---------------
  _ovAnimFinish(){
    const a=this._ovAnim;this._ovAnim=null;
    if(a)try{a.finish();}catch(_){}
  }
  // Decided BEFORE the room switch re-renders: captures what is on screen now.
  _ovPlanSwitch(idx,manual){
    const cAll=this._config,sr=this.shadowRoot;
    if(!sr)return null;
    const from=this._roomIdx;
    const fromOv=this._ovActive?rocOvCfg(cAll,from):null;
    const toOv=rocOvCfg(cAll,idx);
    const fromFp=this._fpActive?rocFpCfg(cAll,from):null; // v6.47.0 floor plan page
    const toFp=rocFpCfg(cAll,idx);
    if(!fromOv&&!toOv&&!fromFp&&!toFp)return null;
    const ov=fromOv||toOv||fromFp||toFp;
    const card=sr.querySelector('ha-card');if(!card)return null;
    const reduced=rocReducedMotion();
    let mode=ov.transition||'zoom';
    if(mode!=='none'&&reduced)mode='fade';
    if(mode==='none')return{kind:'none'};
    const dur=reduced?150:rocOvMs(ov.transition_duration,450);
    const cr=card.getBoundingClientRect();
    const rel=function(el){const r=el.getBoundingClientRect();return{x:r.left-cr.left,y:r.top-cr.top,w:r.width,h:r.height};};
    // 8.6.1: the strip is on both sides of the switch: it stands still. The new view takes it over, so the
    // frozen old one keeps its place open.
    const nv=sr.querySelector('.roc-grid>.roc-reg[data-reg="nav"]'),keep=!!nv&&nv.offsetHeight>0&&!toOv&&(!toFp||!!rocFpStripDef(cAll,toFp,this._profile));
    if(keep){nv.style.boxSizing='border-box';nv.style.height=nv.offsetHeight+'px';nv.style.width=nv.offsetWidth+'px';}
    // page → page (overview ↔ floor plan): a plain fade
    if((fromOv||fromFp)&&(toOv||toFp)){
      const root=sr.querySelector('.wrap .content');
      return root?{kind:'fade-out',layerEl:root,box:rel(root),dur:dur}:null;
    }
    // Floor plan → room: the room grows out of its polygon's box on the plan (D12)
    if(fromFp){
      const root=sr.querySelector('.wrap .content');
      if(!root||!root.querySelector('[data-fp-root]'))return null;
      const T=mode==='zoom'&&manual?this._fpRoomRect(idx,card):null;
      if(T){const tc=((cAll.rooms[idx]||{}).overview_tile)||{};return{kind:'open',root:root,box:rel(root),keep:keep,idx:idx,tile:T,radius:0,focus:rocOvFocus(tc.focus),dur:dur};}
      return{kind:'fade-out',layerEl:root,box:rel(root),dur:dur};
    }
    // Room → floor plan: the room shrinks back into its polygon's box
    if(toFp){
      const grid=sr.querySelector('.roc-grid');
      if(!grid)return null;
      const C=customElements.get('room-overlay-card'),cur=cAll.rooms[from]||{};
      const linked=Array.isArray(toFp.rooms)&&toFp.rooms.some(function(r){return r&&r.room!=null&&String(r.room)===String(cur.id);});
      if(mode==='zoom'&&manual&&linked&&C&&C._rocFloorplan){
        const tc=cur.overview_tile||{};
        return{kind:'close',fp:true,grid:grid,idx:from,focus:rocOvFocus(tc.focus),dur:dur};
      }
      return{kind:'fade-out',layerEl:grid,dur:dur};
    }
    if(fromOv&&!toOv){
      // The whole overview .content (background layer + grid) is frozen.
      const root=sr.querySelector('.wrap .content');
      if(!root||!root.querySelector('[data-ov-root]'))return null;
      const ph=root.querySelector('.roc-ovt[data-ovt="'+idx+'"] .roc-ovt-ph');
      if(mode==='zoom'&&manual&&ph){ // presence follow fades; only a switch the user made zooms
        const T=rel(ph);
        if(T.w>0&&T.h>0){
          return{kind:'open',root:root,idx:idx,tile:T,radius:parseFloat(getComputedStyle(ph).borderTopLeftRadius)||0,focus:rocOvTileFocus(cAll,idx,fromOv,this._profile),dur:dur};
        }
      }
      return{kind:'fade-out',layerEl:root,dur:dur};
    }
    if(toOv&&!fromOv){
      const grid=sr.querySelector('.roc-grid');
      if(!grid)return null;
      if(mode==='zoom'&&manual&&rocOvRooms(cAll,toOv,this._profile).indexOf(from)>=0){
        return{kind:'close',grid:grid,idx:from,focus:rocOvTileFocus(cAll,from,toOv,this._profile),dur:dur};
      }
      return{kind:'fade-out',layerEl:grid,dur:dur};
    }
    return null;
  }
  // FLIP the room's image region onto the tile rect T: transform + clip-path
  // so the room's own stage, cover-fitted with the tile's focus, sits exactly
  // where the tile showed it. Returns the {transform, clip} pair.
  _ovTileXf(reg,T,focus,radius,card){
    const cr=card.getBoundingClientRect();
    const rel=function(el){const r=el.getBoundingClientRect();return{x:r.left-cr.left,y:r.top-cr.top,w:r.width,h:r.height};};
    const R=rel(reg);
    const content=reg.querySelector('.content');
    const S=content?rel(content):R;
    if(!(R.w>0&&R.h>0&&S.w>0&&S.h>0&&T.w>0&&T.h>0))return null;
    const s=Math.max(T.w/S.w,T.h/S.h);
    const Sx=T.x+(T.w-S.w*s)*focus.x,Sy=T.y+(T.h-S.h*s)*focus.y;
    const tx=Sx-R.x-(S.x-R.x)*s,ty=Sy-R.y-(S.y-R.y)*s;
    const L=(T.x-R.x-tx)/s,Tp=(T.y-R.y-ty)/s;
    const Rr=R.w-L-T.w/s,B=R.h-Tp-T.h/s;
    const f=function(n){return n.toFixed(2)+'px';};
    return{transform:'translate('+f(tx)+','+f(ty)+') scale('+s.toFixed(5)+')',clip:'inset('+f(Tp)+' '+f(Rr)+' '+f(B)+' '+f(L)+' round '+f(radius/s)+')'};
  }
  // Waits until the freshly rendered card is laid out. In Home Assistant
  // <ha-card> is a Lit element: right after innerHTML its shadow <slot> does
  // not exist yet, so its children are outside the flat tree — no box, and a
  // transition started then has no "from" state and simply jumps (v6.31.0
  // fix: `transition: fade` did nothing, the zoom back to the overview
  // measured a 0×0 tile). Without Lit (tests, older HA) this runs at once.
  _ovReady(card,el,cb){
    let n=0,fired=false;
    const laid=function(){const r=el.getBoundingClientRect();return r.width>0&&r.height>0;};
    const go=function(){
      if(fired)return;
      if(laid()||n++>30){fired=true;void el.offsetWidth;getComputedStyle(el).opacity;cb();}
      else setTimeout(go,16);
    };
    if(laid()){go();return;}
    const p=card&&card.updateComplete;
    if(p&&typeof p.then==='function')p.then(function(){setTimeout(go,0);},function(){setTimeout(go,0);});
    else setTimeout(go,0);
  }
  // Runs AFTER the switch rendered the new view. Every path ends in exactly
  // the plain switch-room DOM (finish() strips every inline style it set).
  // The frozen layer is attached at once (no flash of the new view); the
  // animation itself starts once the card is laid out (_ovReady).
  _ovRun(plan){
    if(!plan||plan.kind==='none')return;
    const self=this,sr=this.shadowRoot;
    const card=sr&&sr.querySelector('ha-card');if(!card)return;
    const cleanups=[];let done=false,timer=null;
    const anim={finish:function(){
      if(done)return;done=true;clearTimeout(timer);clearTimeout(safety);
      for(const f of cleanups)try{f();}catch(_){}
      if(self._ovAnim===anim)self._ovAnim=null;
    }};
    this._ovAnim=anim;
    const setS=function(el,props){
      const prev={};for(const k in props){prev[k]=el.style[k];el.style[k]=props[k];}
      cleanups.push(function(){for(const k in prev)el.style[k]=prev[k];});
    };
    if(card.style.position!=='relative'&&card.style.position!=='absolute')setS(card,{position:'relative'});
    const ease='cubic-bezier(.2,.8,.2,1)',dur=plan.dur;
    const layer=document.createElement('div');
    // where the frozen page was on the card: under the strip, or all of it
    const B=plan.box||{x:0,y:0},at=plan.box?'left:'+B.x+'px;top:'+B.y+'px;width:'+B.w+'px;height:'+B.h+'px;':'inset:0;';
    cleanups.push(function(){layer.remove();});
    const end=function(ms){clearTimeout(timer);timer=setTimeout(anim.finish,ms);};
    // never leave a frozen layer behind, whatever happens to the async steps
    const safety=setTimeout(anim.finish,dur+2500);
    if(plan.kind==='fade-out'){
      layer.style.cssText='position:absolute;'+at+'z-index:5;pointer-events:none;transition:opacity '+dur+'ms cubic-bezier(.2,.8,.2,1);';
      layer.appendChild(plan.layerEl);card.appendChild(layer);
      this._ovReady(card,layer,function(){
        if(done)return;
        layer.style.opacity='0';
        end(dur+60);
      });
      return;
    }
    const grid=sr.querySelector('.roc-grid');
    if(plan.kind==='open'){
      // Frozen overview BELOW the new room; the room grows out of the tile.
      if(!grid){anim.finish();return;}
      layer.style.cssText='position:absolute;'+at+'z-index:0;pointer-events:none;';
      layer.appendChild(plan.root);card.insertBefore(layer,card.firstChild);
      const src=plan.root.querySelector('.roc-ovt[data-ovt="'+plan.idx+'"] .roc-ovt-ph');
      if(src)src.style.visibility='hidden';
      setS(grid,{position:'relative',zIndex:'1'});
      const img=grid.querySelector('.roc-reg[data-reg="image"]');
      if(!img){anim.finish();return;}
      const others=[].slice.call(grid.querySelectorAll('.roc-reg')).filter(function(r){return r!==img&&!(plan.keep&&r.dataset.reg==='nav');});
      setS(img,{visibility:'hidden'});
      others.forEach(function(o){setS(o,{opacity:'0',transform:'none',transition:'none'});});
      const base=this._roomCfg&&this._roomCfg.base_image;
      const go=function(){
        if(done)return;
        // Each region slides in from the edge it sits on (measured now that
        // the card is laid out).
        const ir=img.getBoundingClientRect();
        others.forEach(function(o){
          const r=o.getBoundingClientRect();
          o.style.transform=r.bottom<=ir.top+1?'translateY(-16px)':(r.top>=ir.bottom-1?'translateY(16px)':(r.right<=ir.left+1?'translateX(-16px)':(r.left>=ir.right-1?'translateX(16px)':'none')));
        });
        // Start from the room's real state, not from overlays fading in from 0:
        // apply one state pass with the layers' own transitions off.
        const lay=[].slice.call(img.querySelectorAll('.layer,.glow'));
        const tr=lay.map(function(el){const v=el.style.transition;el.style.transition='none';return v;});
        try{self._update();}catch(_){}
        void img.offsetWidth;
        lay.forEach(function(el,k){el.style.transition=tr[k];});
        const xf=self._ovTileXf(img,plan.tile,plan.focus,plan.radius,card);
        if(!xf){anim.finish();return;}
        // The tile shows the room's whole stage; the room view crops it to its
        // image region. Let the stage overflow the region while clip-path does
        // the cropping, so the first frame IS the tile and the last IS the room.
        const wrapEl=img.querySelector('.wrap');
        if(wrapEl)setS(wrapEl,{overflow:'visible'});
        setS(img,{overflow:'visible',transformOrigin:'0 0',willChange:'transform,clip-path',transition:'none',transform:xf.transform,clipPath:xf.clip});
        img.style.visibility='';
        void img.offsetWidth;
        img.style.transition='transform '+dur+'ms '+ease+',clip-path '+dur+'ms '+ease;
        img.style.transform='translate(0px,0px) scale(1)';
        img.style.clipPath='inset(0px 0px 0px 0px round 0px)';
        setS(layer,{transition:'opacity '+dur+'ms ease,transform '+dur+'ms '+ease,transformOrigin:(plan.tile.x-B.x+plan.tile.w/2)+'px '+(plan.tile.y-B.y+plan.tile.h/2)+'px'});
        layer.style.opacity='0';layer.style.transform='scale(.96)';
        setTimeout(function(){
          if(done)return;
          others.forEach(function(o){o.style.transition='opacity 250ms ease,transform 300ms ease';o.style.opacity='1';o.style.transform='none';});
        },Math.round(dur*0.7));
        end(dur+320);
      };
      rocOvDecode(base,150).then(function(){if(!done)self._ovReady(card,img,go);});
      return;
    }
    if(plan.kind==='close'){
      // Frozen old room ABOVE the new overview; its photo shrinks into the tile (or, v6.47.0,
      // into its room's box on the floor plan).
      const root=sr.querySelector(plan.fp?'[data-fp-root]':'[data-ov-root]');
      const tile=plan.fp?null:(root&&root.querySelector('.roc-ovt[data-ovt="'+plan.idx+'"]'));
      const ph=tile&&tile.querySelector('.roc-ovt-ph');
      if(!root||(!plan.fp&&!ph)){anim.finish();return;}
      layer.style.cssText='position:absolute;inset:0;z-index:5;pointer-events:none;';
      setS(plan.grid,{height:'100%'});
      layer.appendChild(plan.grid);card.appendChild(layer);
      setS(root,{opacity:'0',transition:'none'});
      this._ovReady(card,root,function(){
        if(done)return;
        // Bring the tile into view inside the scrolling grid first.
        const gEl=plan.fp?null:root.querySelector('[data-ov-grid]');
        if(gEl&&gEl.contains(tile)){
          const gr=gEl.getBoundingClientRect(),tr=tile.getBoundingClientRect();
          if(tr.top<gr.top)gEl.scrollTop-=gr.top-tr.top+8;
          else if(tr.bottom>gr.bottom)gEl.scrollTop+=tr.bottom-gr.bottom+8;
        }
        let T=null;
        if(plan.fp)T=self._fpRoomRect(plan.idx,card);
        else{const cr=card.getBoundingClientRect(),pr=ph.getBoundingClientRect();T={x:pr.left-cr.left,y:pr.top-cr.top,w:pr.width,h:pr.height};}
        if(!T){anim.finish();return;}
        const img=plan.grid.querySelector('.roc-reg[data-reg="image"]');
        const xf=img&&self._ovTileXf(img,T,plan.focus,ph?(parseFloat(getComputedStyle(ph).borderTopLeftRadius)||0):0,card);
        if(!xf){anim.finish();return;}
        if(ph)setS(ph,{visibility:'hidden'});
        const wrapOld=img.querySelector('.wrap');
        if(wrapOld)wrapOld.style.overflow='visible';
        img.style.overflow='visible';
        const rr=root.getBoundingClientRect(),rc=card.getBoundingClientRect();
        setS(root,{transform:'scale(.96)',transformOrigin:(T.x-rr.left+rc.left+T.w/2)+'px '+(T.y-rr.top+rc.top+T.h/2)+'px'});
        [].slice.call(plan.grid.querySelectorAll('.roc-reg')).forEach(function(o){
          if(o!==img)o.style.transition='opacity '+Math.round(dur*0.45)+'ms ease';
        });
        img.style.transformOrigin='0 0';img.style.willChange='transform,clip-path';
        img.style.clipPath='inset(0px 0px 0px 0px round 0px)';
        void img.offsetWidth;
        img.style.transition='transform '+dur+'ms '+ease+',clip-path '+dur+'ms '+ease;
        img.style.transform=xf.transform;img.style.clipPath=xf.clip;
        [].slice.call(plan.grid.querySelectorAll('.roc-reg')).forEach(function(o){if(o!==img)o.style.opacity='0';});
        root.style.transition='opacity '+Math.round(dur*0.8)+'ms ease,transform '+dur+'ms '+ease;
        root.style.opacity='1';root.style.transform='scale(1)';
        end(dur+60);
      });
    }
  }

  // A config the renderer cannot handle used to leave an empty card (the exception escaped
  // `set hass`, visible only in the console). It now shows Home Assistant-style error text in the
  // card and stays quiet until the next setConfig() (7.0.0-beta.4).
  _render(){
    try{this._renderInner();this._rocErr=null;}
    catch(e){
      this._rocErr=e;
      try{console.error('[room-overlay-card] render failed:',e);}catch(_){}
      try{
        this.shadowRoot.innerHTML='<ha-card style="padding:12px 16px;color:var(--error-color,#db4437);font:14px/1.4 var(--paper-font-body1_-_font-family,sans-serif);border:1px solid var(--error-color,#db4437);"><b>Room Overlay Card</b> — configuration error<br><span style="color:var(--primary-text-color);font-family:monospace;font-size:12px;"></span></ha-card>';
        const sp=this.shadowRoot.querySelector('span');if(sp)sp.textContent=String((e&&e.message)||e);
      }catch(_){}
      this._relevantEntities=[];this._relevantAttrSources=[];this._navEntities=null;this._navAttrSources=null;
      this._rendered=true; // nothing to update; a new setConfig() renders again
    }
  }
  _renderInner(){
    if(!this._config)return;
    if(this._confirmDone)this._confirmDone(false); // an open confirmation does not survive a re-render
    this._ovAnimFinish(); // a running overview zoom ends in its final state first
    const _gen=++this._renderGen; // stale async mounts (card helpers) bail via this
    this._haTrim(_gen-1); // embedded cards of earlier renders: which ones stay parked for reuse (_haCard)
    const cAll=this._config;
    // URL deep-link: the first render honours #<key>=<room> (opt-in via url_sync);
    // otherwise reflect the starting room so the URL is immediately bookmarkable.
    if(!this._hashInit){
      this._hashInit=true;
      const _hi=this._roomIdxFromHash();
      if(_hi>=0){this._roomIdx=_hi;this._manualHoldUntil=Date.now()+rocFollowMs(cAll,'hold',rocProfile(cAll,this._vpW(),this._vpH()));}
      else{
        // 8.7.0: the page a card opens on is never one that is left out of this profile
        if(Array.isArray(cAll.rooms)&&!cAll._roc_mini&&!cAll._roc_ghost&&!cAll._roc_preview&&!cAll._roc_studio){const _p0=rocProfile(cAll,this._vpW(),this._vpH());if(rocHidden(cAll.rooms[this._roomIdx],_p0))this._roomIdx=rocStep(cAll,this._roomIdx,1,_p0);}
        this._writeRoomHash(this._roomIdx);
      }
    }
    const c=roomMerge(cAll,this._roomIdx); // active room view (or plain config)
    this._roomCfg=c;
    this._zoomScale=1;this._wrapTA='';
    const tm=c.test_mode??false;
    // Active layout profile — by the AVAILABLE VIEWPORT shape (w/h ratio), not
    // by device type. Test mode can force the other profile via the ⇅ button.
    let _rt=rocProfile(cAll,this._vpW(),this._vpH());
    if(tm&&this._profFlipped)_rt=(_rt==='portrait')?'landscape':'portrait';
    const _tier=tm?null:_rt; // element profile-overrides are off in test mode (so dragging edits the base profile)
    this._tier=_tier;
    const _vt=_rt; // per-profile SCALARS follow the real profile even in test mode
    this._vt=_vt;this._profile=_rt;
    // Swipe ghosts AND nav.live:full minis (§3 NAV_LIVE_FULL_PLAN.md) both want the
    // collapsed image-only grid below — a mini is a persistent restricted
    // instance, not a <0.5s ghost, but shares the same "just render the room
    // picture" grid shape. Height behaviour DIFFERS from a ghost though (see
    // _isMini/_rootH below): a ghost stretches to fill an externally-dictated
    // box (the swipe container, already sized to match the real card); a mini
    // renders at a fixed reference WIDTH with its own aspect-derived height,
    // then gets scaled as a whole to fit its thumbnail (NAV_LIVE_FULL_PLAN.md
    // §6) — stretching it to an arbitrary thumb height would distort it.
    // Camera/template skipping stays gated on the literal c._roc_ghost checks
    // elsewhere (unaffected by this) — minis opt into those via nav.mini.*.
    const _isGhost=!!c._roc_ghost;
    const _isMini=!!c._roc_mini;
    // Overview page (v6.30.0, OVERVIEW_PLAN.md): the room's OWN `overview:`
    // block — a top-level one would make every room an overview. Its content
    // is the overview, never the room keys it may inherit from top level; a
    // swipe ghost / nav mini of it draws a placeholder instead of the grid.
    const _ovDef=rocOvCfg(cAll,this._roomIdx);
    const _ovOn=!!_ovDef&&!_isGhost&&!_isMini;
    const _ovPh=!!_ovDef&&!_ovOn;
    const _ovAny=rocOvAny(cAll);
    this._ovActive=_ovOn;
    // Floor plan page (v6.47.0, V7_PLAN.md §6): the same page model — the room's own
    // `floorplan:` block, drawn by the lazily loaded renderer into [data-fp-root].
    const _fpDef=rocFpCfg(cAll,this._roomIdx);
    const _fpOn=!!_fpDef&&!_isGhost&&!_isMini;
    const _fpPh=!!_fpDef&&!_fpOn;
    const _fpAny=rocFpAny(cAll);
    this._fpActive=_fpOn;
    if(_ovDef||_fpDef){
      ['overlays','zones','badges','elements','icons','labels','gauges','vacuum_widgets','glows','blinds','groups','cards_above','cards_below'].forEach(function(k){c[k]=[];});
      c.light_controls=null;c.weather_overlay=null;c.base_camera=null;c.base_image_conditions=null;c.filter_conditions=null;c.brightness_model=null;c.tap_action=null;c.zoom=false;c.parallax=false;
      c.base_image=_ovDef?(_ovDef.background||''):'';
    }
    // Grid definition for the active profile (swipe ghosts + minis render the image region only)
    // 8.6.1: a floor plan page keeps the room strip — it is a room among the others and the way out (`strip: false`: the whole card)
    const _fpLp=_fpOn?rocFpStripDef(cAll,_fpDef,_rt):null;
    const _lp=_fpLp?_fpLp:(_isGhost||_isMini||_ovOn||_fpOn)?{columns:[100],rows:[100],place:{image:{row:1,col:1}}}
      :(rocProfileDef(cAll,_rt)||{columns:[100],rows:[100],place:{image:{row:1,col:1}}});
    this._lp=_lp;
    const _arResolved=tVal(c.aspect_ratio,_vt)||'16/9';
    const br=String(tVal(c.border_radius,_vt)??'12px').replace(/[<>]/g,''); // also written into the <style> block: nothing may close it (7.0.1)
    // Root height: viewport (default) | fill | container | fixed CSS length.
    // Ghosts and editor previews fill/fix their host instead of the viewport.
    const _lhRaw=(cAll.layout&&cAll.layout.height)||'viewport';
    // Portrait, default 'viewport' mode: size from CONTENT (width is the real
    // limiting factor in portrait), not a forced full-screen pin — force-
    // filling the leftover vertical space just stretches every region
    // proportionally past what it actually needs. Landscape (the kiosk/wall-
    // tablet use case) keeps the viewport-fill goal. An explicit
    // layout.height (container/fixed) always wins, in either profile.
    // 'fill' (v6.13.0) is the escape hatch from that portrait default: a
    // panel-view cockpit dashboard (sections/panels, image row on '1fr') wants
    // the phone screen genuinely pinned full-height too, so its bottom sheet
    // has real screen to open into — 'fill' behaves exactly like 'viewport'
    // but also opts portrait INTO the pin instead of sizing to content.
    const _isStubCard=rocIsStubCfg(cAll);
    const _pinHeight=_lhRaw==='viewport'||_lhRaw==='fill';
    const _naturalRoot=!_ovOn&&!_fpOn&&!_isGhost&&!_isMini&&!c._roc_preview&&_rt==='portrait'&&_lhRaw==='viewport';
    let _rootH;
    if(_isGhost)_rootH='100%';
    else if(_isMini)_rootH='auto';       // aspect-derived, via _wrapAspect below — never stretched
    else if(c._roc_preview||_isStubCard)_rootH='auto';  // aspect-derived, via _wrapAspect below — was a guessed fixed 420px, left blank space under shorter content
    else if(_naturalRoot)_rootH='auto';
    else if(_pinHeight)_rootH=this._rootHPx?this._rootHPx+'px':'calc(100svh - var(--header-height,56px))'; // pinned px survives re-renders (room switch); CSS calc is first-paint only, refined by _layoutRootHeight()
    else if(_lhRaw==='container')_rootH='100%';
    else _rootH=(typeof _lhRaw==='number')?_lhRaw+'px':String(_lhRaw);
    // ---- Multi-room navigation strip -------------------------------------
    let navHtml='',_navKey='';
    const navCfg=cAll.nav||{};
    const navStyle=Array.isArray(cAll.rooms)&&cAll.rooms.length>1?(navCfg.style||'thumbnails'):'none';
    // nav.live: 'full' — persistent live mini <room-overlay-card> per thumbnail
    // (NAV_LIVE_FULL_PLAN.md). Only meaningful for thumbnails; tabs/dots have
    // no image box to host one.
    const _navLiveReal=navStyle==='thumbnails'&&(navCfg.live==='full'||navCfg.live==='custom');
    // position: top | bottom | left | right | auto (auto = side rail on wide cards)
    let navPos=navCfg.position||'top';
    if(navPos==='auto')navPos='top'; // v4: position only orients the strip; placement comes from the layout grid
    if(navStyle==='none')navPos='top';
    this._navPos=navPos;
    const _navSide=navPos==='left'||navPos==='right';
    if(navStyle!=='none'){
      const nh=navCfg.height||'64px';
      const _nr=rocRatio(tVal(c.aspect_ratio,_vt))||16/9;
      const navSelfIdx=this._roomIdx;
      // nav.width: css size | 'auto' (stretch items across the available strip)
      const nwRaw=navCfg.width;
      const _thDerived='calc('+nh+' * '+_nr.toFixed(3)+')';
      let _thFlex;
      // 'auto' stretches items in horizontal strips; a vertical side rail has no
      // intrinsic width to stretch into, so it falls back to the derived width
      if(nwRaw==='auto')_thFlex=_navSide?('flex:none;width:'+_thDerived+';'):'flex:1 1 0;min-width:0;';
      else _thFlex='flex:none;width:'+(nwRaw||_thDerived)+';';
      // Mobile: wrap the strip — all thumbnails shrink onto row 1 (keeping
      // aspect via aspect-ratio), custom cards + follow button wrap to row 2
      const _navMob=!_navSide&&_rt==='portrait';
      if(_navMob)_thFlex='flex:1 1 0;min-width:0;';
      // Mobile thumbs: fixed (shorter) height so both chips fit; image crops to cover
      const _thSize='height:'+(_navMob?(navCfg.mobile_height||'48px'):nh)+';';
      const _navBreak=_navMob?'<div style="flex-basis:100%;height:0;"></div>':'';
      const _tabFlex=(nwRaw==='auto'&&!_navSide)?'flex:1 1 0;min-width:0;justify-content:center;':'flex:none;';
      // v6.25.0: nav.rows / nav.cards_position — thumbnails in a grid of N rows
      // (e.g. 3+3 on a phone) with the strip cards beside the grid (spanning
      // every row) or on their own row below it. Both take a plain value or
      // {portrait, landscape}. A profile left out gets the default — on purpose
      // NOT tVal()'s fallback to the other profile: rows: {portrait: 2} must not
      // also turn the landscape strip into two rows. Neither key set → the
      // pre-v6.25.0 strip, byte for byte (the _navGrid=false path below).
      const _navPV=function(v){return(v!=null&&typeof v==='object'&&!Array.isArray(v))?v[_rt]:v;};
      const _nRows=Math.max(1,Math.min(6,parseInt(_navPV(navCfg.rows),10)||1));
      const _cpos=_navPV(navCfg.cards_position);
      const _navGrid=navStyle==='thumbnails'&&!_navSide&&(_nRows>1||_cpos==='side'||_cpos==='below');
      const _cardsBelow=_navGrid&&(_cpos==='below'||(_cpos!=='side'&&_navMob));
      const _rowH=_navMob?(navCfg.mobile_height||'48px'):nh;     // height of ONE thumbnail row
      const _gridStretch=_navMob||nwRaw==='auto';                // columns share the width vs fixed item width
      const _gridH=_nRows>1?'calc('+_nRows+' * '+_rowH+' + '+((_nRows-1)*6)+'px)':_rowH;
      const _nvOff=function(r){return!!r&&(((r.overview||r.floorplan)&&r.nav_hidden===true)||rocHidden(r,_rt));}; // kept out of the strip (O12), left out of this profile (8.7.0)
      const _nsOn=!!rocNsCfg(cAll),_nvN=cAll.rooms.filter(function(r){return!_nvOff(r);}).length;
      const _gridCols=Math.max(1,Math.ceil((cAll.rooms.some(function(r){return rocHidden(r,_rt);})?_nvN+(_nsOn?1:0):(cAll.rooms||[]).length)/_nRows));
      const _gridOpen=_navGrid?'<div class="roc-thumbgrid" style="'+escA('display:grid;grid-template-columns:repeat('+_gridCols+','+(_gridStretch?'minmax(0,1fr)':((nwRaw&&nwRaw!=='auto')?nwRaw:_thDerived))+');grid-auto-rows:'+_rowH+';gap:6px;min-width:0;'+(_gridStretch?(_cardsBelow?'flex:1 1 100%;':'flex:1 1 0;'):'flex:none;')+'')+'">':'';
      const _gridClose=_navGrid?'</div>'+(_cardsBelow?'<div style="flex-basis:100%;height:0;"></div>':''):'';
      // nav.cards: arbitrary HA cards inside the strip ({width, card, placement} or plain card config)
      const _navCardOne=function(cc,ci){
        const w=cc&&cc.width;
        const sz=_navGrid
          ?(_cardsBelow
            ?('height:'+nh+';'+(w?'flex:none;width:'+w+';':'flex:1 1 0;min-width:0;'))
            :('height:'+_gridH+';'+(w?'flex:none;width:'+w+';':(_gridStretch?'flex:1 1 0;min-width:0;':'flex:1 1 auto;min-width:140px;'))))
          :_navSide
          ?('width:100%;'+(w?'height:'+w+';':'min-height:'+nh+';'))
          :('height:'+nh+';'+(w?'flex:none;width:'+w+';':(_navMob?'flex:1 1 0;min-width:0;':'flex:1 1 auto;min-width:140px;')));
        return'<div data-nav-card="'+ci+'" style="'+escA(''+sz+'overflow:hidden;border-radius:6px;position:relative;')+'"></div>';
      };
      const _navCardsStart=(navCfg.cards||[]).map(function(cc,ci){return cc&&cc.placement==='start'?_navCardOne(cc,ci):'';}).join('');
      // 8.6.0: the state of the home — in the grid's free cells when it has some, else like a strip card
      const _nsFree=_navGrid&&_nsOn?_gridCols*_nRows-_nvN:0;
      const _nsSpan=Math.min(_nsFree,_gridCols),_nsCell=_nsFree>0?rocNsHtml('height:'+_rowH+';grid-column:span '+_nsSpan+';',_nsSpan>1):'';
      const _nsEnd=!_nsOn||_nsCell?'':rocNsHtml(_navGrid?(_cardsBelow?'height:44px;flex:1 1 100%;':'height:'+_gridH+';flex:1 1 180px;min-width:160px;')
        :(_navSide?'width:100%;min-height:'+nh+';':(navStyle==='thumbnails'?(_navMob?'height:44px;':'height:'+nh+';'):'height:36px;')+(_navMob?'flex:1 1 100%;':'flex:1 1 180px;min-width:160px;')));
      const _navCardsEnd=(navCfg.cards||[]).map(function(cc,ci){return cc&&cc.placement==='start'?'':_navCardOne(cc,ci);}).join('');
      // Follow button — only when THIS device resolves room_entity to a real,
      // existing presence sensor (by_browser → by_user → default). Devices with
      // no usable presence source (e.g. a phone not in the mapping) don't show it.
      const _fbEnt=this._followBtnEntity();
      const _fbHtml=(navCfg.follow_button!==false&&_fbEnt&&this._hass&&this._hass.states[_fbEnt])
        ?'<button data-nav-follow title="Jump to my room (presence)" style="flex:none;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;border:1px solid var(--divider-color,#555);background:none;color:var(--primary-text-color,#fff);cursor:pointer;"><ha-icon icon="mdi:crosshairs-gps" style="--mdc-icon-size:18px;"></ha-icon></button>'
        :'';
      // Built twice: for the active room, and with no room active as a key —
      // a room switch whose key is unchanged keeps the existing nav DOM
      // (v6.23.0, see _navOld below) and only moves the "active" marker.
      const _navBuild=(navSelfIdx)=>{return'<div class="roc-nav'+(navCfg.dim_inactive===false?'':' roc-dim')+'" style="'+escA('display:flex;box-sizing:border-box;'+(_navSide?'flex-direction:column;overflow-y:auto;overflow-x:hidden;height:100%;':(_navGrid?((_cardsBelow?'flex-wrap:wrap;':'')+(_gridStretch?'':'overflow-x:auto;')):(_navMob?'flex-wrap:wrap;':'overflow-x:auto;')))+'gap:6px;padding:6px;align-items:center;scrollbar-width:thin;')+'">'
        +_navCardsStart
        +_gridOpen+cAll.rooms.map((r,ri)=>{
          const act=ri===navSelfIdx;
          if(_nvOff(r))return'';
          if(navStyle==='dots')
            return'<button data-nav-room="'+ri+'" aria-label="'+escA(r.name||r.id)+'" style="'+escA('width:10px;height:10px;border-radius:50%;border:none;cursor:pointer;background:'+(act?'var(--primary-color,#03a9f4)':'var(--divider-color,#666)')+';padding:0;flex:none;')+'"></button>';
          if(navStyle==='tabs')
            return'<button data-nav-room="'+ri+'" style="'+escA('display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:16px;border:1px solid '+(act?'var(--primary-color,#03a9f4)':'var(--divider-color,#444)')+';cursor:pointer;background:'+(act?'rgba(3,169,244,0.15)':'none')+';color:var(--primary-text-color,#fff);font-size:12px;'+_tabFlex+'')+'">'+(r.icon?'<ha-icon icon="'+escA(r.icon)+'" style="--mdc-icon-size:16px;"></ha-icon>':'')+escA(r.name||r.id||'')+'</button>';
          // An overview page shows as an icon thumbnail — a mini of a grid of minis is noise (O12)
          // 8.6.0: …except a floor plan with a picture of its own (the thumbnail below), and the overview's weather
          if(r&&(r.overview||(r.floorplan&&!r.base_image))){const _sky=navStyle==='thumbnails'&&rocNsSky(r,this._hass),_ovbg=(r.overview&&typeof r.overview==='object'&&r.overview.background)||'';
            return'<div class="roc-thumb roc-thumb-ov" data-nav-room="'+ri+'" data-thumb="'+ri+'"'+(act?' data-act':'')+' tabindex="0" role="button" aria-label="'+escA(r.name||r.id)+'" style="'+escA('position:relative;'+(_navGrid?'height:'+_rowH+';min-width:0;':_thSize+_thFlex)+'border-radius:6px;overflow:hidden;cursor:pointer;background-size:cover;background-position:center;'+(_ovbg?'background-image:url(\''+(escUrl(_ovbg))+'\');':'')+'border:2px solid '+(act?'var(--primary-color,#03a9f4)':'transparent')+';box-sizing:border-box;transition:border-color .2s ease,opacity .2s ease;')+'">'+(_sky?rocNsSkyHtml(r):'<ha-icon icon="'+escA(r.icon||(r.overview?'mdi:view-dashboard':'mdi:floor-plan'))+'" style="pointer-events:none;"></ha-icon>')+'</div>';}
          // thumbnails — live mini-render: base image + filter + sensor chips
          return'<div class="roc-thumb" data-nav-room="'+ri+'" data-thumb="'+ri+'"'+(act?' data-act':'')+' tabindex="0" role="button" aria-label="'+escA(r.name||r.id)+'" style="'+escA('position:relative;'+(_navGrid?'height:'+_rowH+';min-width:0;':_thSize+_thFlex)+'border-radius:6px;overflow:hidden;cursor:pointer;background-size:cover;background-position:center;'+(_navLiveReal?'':(r.base_image?'background-image:url(\''+(escUrl(r.base_image))+'\');':''))+'border:2px solid '+(act?'var(--primary-color,#03a9f4)':'transparent')+';box-sizing:border-box;transition:border-color .2s ease,filter 1.5s ease,opacity .2s ease;')+'">'
            +(_navLiveReal?'<div data-thumb-mini="'+ri+'" style="position:absolute;inset:0;overflow:hidden;pointer-events:none;"></div>':'')
            +'<div data-thumb-chips="'+ri+'" style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;padding:3px 5px;pointer-events:none;font-family:inherit;font-weight:600;font-size:11px;line-height:1.35;font-variant-numeric:tabular-nums;text-shadow:0 1px 2px rgba(0,0,0,0.9);color:var(--roc-text-c);"></div></div>';
        }).join('')+_nsCell+(_navGrid?_gridClose:_navBreak)+_navCardsEnd+_nsEnd+_fbHtml+'</div>';};
      navHtml=_navBuild(navSelfIdx);
      _navKey=_navBuild(-1);
    }

    // Group state init — keep existing state, add newly declared groups
    const _prevGS=this._groupState||{};
    this._groupState={};
    for(const g of(c.groups||[])){
      this._groupState[g.id]=g.id in _prevGS?_prevGS[g.id]:(g.visible??false);
    }
    // Reset handlers/timers/subscriptions from previous render
    if(this._tmKeyHandler){document.removeEventListener('keydown',this._tmKeyHandler);this._tmKeyHandler=null;}
    if(this._hlHandler){window.removeEventListener('roc-highlight',this._hlHandler);this._hlHandler=null;}
    if(this._camTimer){clearInterval(this._camTimer);this._camTimer=null;}
    if(this._relTimer){clearInterval(this._relTimer);this._relTimer=null;}
    this._relNeeded=false; // recomputed from the new config at the end of _render
    if(this._orientHandler){window.removeEventListener('deviceorientation',this._orientHandler);this._orientHandler=null;}
    if(this._hashHandler){window.removeEventListener('hashchange',this._hashHandler);this._hashHandler=null;}
    this._teardownTemplates();
    this._selectedTM=null;
    // URL deep-link: follow back/forward navigation and external hash edits
    if(this._urlSyncKey()&&Array.isArray(cAll.rooms)&&cAll.rooms.length>1){
      const _hashSelf=this;
      this._hashHandler=function(){
        if(_hashSelf._hashMuted)return;
        const hi=_hashSelf._roomIdxFromHash();
        if(hi>=0&&hi!==_hashSelf._roomIdx)_hashSelf._switchRoom(hi,0,true);
      };
      window.addEventListener('hashchange',this._hashHandler);
    }

    const ovHtml=(c.overlays||[]).map((ov,i)=>{
      // transform-origin is where the hinge / axle sits ON THE IMAGE (the layer
      // covers the whole stage, so it is a % of the photo, not of the PNG's
      // visible pixels) — static config, so it belongs in the markup.
      const _tf=ov.transform;
      const _tfSt=_tf?('transform-origin:'+(_tf.origin||'50% 50%')+';will-change:transform;'+(_tf.perspective?'transform-style:preserve-3d;':'')):'';
      const _tfTr=_tf?(',transform '+(_tf.transition||'0.8s ease')):'';
      return'<div class="layer ov" data-ov="'+escA(ov.id)+'" style="'+escA('z-index:'+(ov.z_index??i+1)+';opacity:0;'+_tfSt+'transition:opacity '+(ov.transition??'2s ease')+',filter '+(ov.transition??'2s ease')+_tfTr+';')+'"></div>';
    }).join('');
    const zHtml=(c.zones||[]).map(z0=>{const z=tApply(z0,_tier);const act=z.tap_action||z.hold_action||z.double_tap_action||z.slider;const a11y=act?` tabindex="0" role="button" aria-label="${escA(z.id)}"`:'';return`<div class="zone" data-z="${escA(z.id)}"${a11y} style="${escA(`top:${z.top};left:${z.left};width:${z.width};height:${z.height};z-index:${z.z_index??50};cursor:${act?'pointer':'default'};box-sizing:border-box;-webkit-tap-highlight-color:transparent;${tm?'outline:3px solid red;background:rgba(255,0,0,0.08);':''}`)}" title="${tm?escA(`[${z.id}] ${z.top} ${z.left} ${z.width}x${z.height}`):''}">${tm?`<span class="zlabel">${escA(z.id)}</span>`:''}</div>`;}).join('');
    const bHtml=(c.badges||[]).map(b=>{const animSt=rocAnimCss(b);const _bAct=b.tap_action||b.hold_action||b.double_tap_action;const _bA11y=_bAct?' tabindex="0" role="button" aria-label="'+escA(b.id)+'"':'';return'<div class="badge" data-b="'+escA(b.id)+'"'+_bA11y+' style="'+escA(''+makeBadgePos(tApply(b,_tier))+';cursor:'+(_bAct?'pointer':'default')+';-webkit-tap-highlight-color:transparent;'+animSt+'')+'">'+(b.icon?'<ha-icon data-bi="'+escA(b.id)+'" icon="'+escA(b.icon)+'" style="color:white;--mdc-icon-size:14px;width:14px;height:14px;display:flex;"></ha-icon>':'')+(b.label!==undefined||b.label_template!==undefined?'<span class="blabel" data-bl="'+escA(b.id)+'"></span>':'')+'</div>';}).join('');
    const _cardW=this.offsetWidth||300;
    const icoHtml=(c.icons||[]).map(ico0=>{const ico=tApply(ico0,_tier);const sz=resolveSize(ico.size||'20px',_cardW);const isChip=!!ico.chip;const _ibg=isChip?'border-radius:50%;padding:9px;box-sizing:content-box;':(ico.background?'background:'+ico.background+';border-radius:50%;padding:7px;box-sizing:content-box;':'');const _icoAct=ico.tap_action||ico.hold_action||ico.double_tap_action;const a11y=_icoAct?' tabindex="0" role="button" aria-label="'+escA(ico.id)+'"':'';return'<div class="ico'+(isChip?' ico-chip':'')+'" data-ico="'+escA(ico.id)+'"'+a11y+' style="'+escA('position:absolute;top:'+ico.top+';left:'+ico.left+';z-index:'+(ico.z_index??6)+';cursor:'+(_icoAct?'pointer':'default')+';-webkit-tap-highlight-color:transparent;display:flex;align-items:center;justify-content:center;'+_ibg+rocAnimCss(ico))+'"><ha-icon data-icoicon="'+escA(ico.id)+'" icon="'+escA(ico.icon||'')+'" style="'+escA('--mdc-icon-size:'+sz+';width:'+sz+';height:'+sz+';display:flex;color:var(--roc-icon-color,#fff);pointer-events:none;position:relative;z-index:2;')+'"></ha-icon>'+(rocIcoSection(ico,this._config)?'<span class="ico-ring" data-ico-ring></span><span class="ico-badge" data-ico-badge></span>':'')+'</div>';}).join('');
    // Overview page markup (OVERVIEW_PLAN.md §3). Dock launchers join c.icons
    // AFTER icoHtml was built, so they get the icon pipeline's listeners and
    // section status (ring, badge) without being drawn on the photo.
    let _ovHtml='',_ovMeta=null;
    if(_ovOn){const _ob=this._ovBuild(cAll,_ovDef,_rt);_ovHtml=_ob.html;_ovMeta=_ob.meta;c.icons=_ovMeta.dockIcons;}
    else if(_ovPh)_ovHtml='<div class="roc-ov-ph"><ha-icon icon="'+escA(((cAll.rooms||[])[this._roomIdx]||{}).icon||'mdi:view-dashboard')+'"></ha-icon></div>';
    else if(_fpOn){
      // 7.3.0: lenses + section launchers in a dock under the plan (68-heat-house.js)
      const _fd=rocFpDockBuild(this,cAll,_fpDef);
      _ovHtml='<div class="roc-fp" data-fp-root'+(_fd.dock?' style="bottom:var(--roc-fpd-h,60px)"':'')+'></div>'+_fd.html;
      c.icons=_fd.icons;
    }
    else if(_fpPh)_ovHtml='<div class="roc-ov-ph"><ha-icon icon="'+escA(((cAll.rooms||[])[this._roomIdx]||{}).icon||'mdi:floor-plan')+'"></ha-icon></div>';

    const vwHtml=(_isGhost||_isMini)?'':(c.vacuum_widgets||[]).map(vw0=>{
      const vw=tApply(vw0,_tier);
      const vwSz=resolveSize(vw.size||'44px',_cardW);
      const a11y=vw.tap_action?' tabindex="0" role="button" aria-label="'+escA(vw.id)+'"':'';
      return'<div class="vw vw-rest" data-vw="'+escA(vw.id)+'"'+a11y+' style="'+escA('position:absolute;top:'+vw.top+';left:'+vw.left+';width:'+vwSz+';height:'+vwSz+';z-index:'+(vw.z_index??7)+';cursor:'+(vw.tap_action?'pointer':'default')+';-webkit-tap-highlight-color:transparent;')+'"><div class="vw-bg" data-vwbg="'+escA(vw.id)+'"></div>'+vwIconHtml(vw)+'<span class="vw-count" data-vwc="'+escA(vw.id)+'" style="display:none;"></span></div>';
    }).join('');
    // Geometry in % of the stage (like zones), so a resize handle writes the
    // same units it reads. A circle sets width only and derives its height from
    // aspect-ratio -- a % height would be measured against the stage HEIGHT and
    // turn every circle into an ellipse on a non-square card.
    const _glowGeom=(g)=>{
      const box=(g.shape==='ellipse'||g.shape==='wash');
      return box?('width:'+(g.width||g.size||'25%')+';height:'+(g.height||g.width||g.size||'25%')+';')
                :('width:'+(g.size||g.width||'25%')+';aspect-ratio:1;');
    };
    const glowHtml=(c.glows||[]).map(g0=>{
      const g=tApply(g0,_tier);
      let _fx='position:absolute;inset:0;';
      if(g.shape!=='wash')_fx+='border-radius:50%;';
      else if(g.border_radius)_fx+='border-radius:'+g.border_radius+';';
      if(g.animation==='flicker')_fx+='animation:roc-gw-flicker '+(g.animation_speed||'3.1s')+' ease-in-out infinite;';
      else if(g.animation==='pulse')_fx+='animation:roc-gw-pulse '+(g.animation_speed||'4s')+' ease-in-out infinite;';
      // top/left is the CENTRE of the glow (a lamp is a point, not a box), done
      // with a transform so _makeDraggable/_snapPos keep working on top/left %.
      const _anchor=g.anchor==='corner'?'':'transform:translate(-50%,-50%);';
      return'<div class="glow" data-glow="'+escA(g0.id)+'" style="'+escA('position:absolute;top:'+(g.top??'50%')+';left:'+(g.left??'50%')+';'+_glowGeom(g)+_anchor+'z-index:'+(g.z_index??2)+';opacity:0;mix-blend-mode:'+(g.blend||'screen')+';transition:opacity '+(g.transition||'0.6s ease')+';')+'"><div class="glow-fx" data-glowfx="'+escA(g0.id)+'" style="'+escA(''+_fx+'')+'"></div></div>';
    }).join('');
    // Edit mode draws its own un-blended chrome box per glow (drag + resize
    // handles + id tag). Handles parented to the glow itself would inherit its
    // state-driven opacity and be screen-blended into the photo, so the real
    // glow layer stays exactly as it renders on the dashboard and all editing
    // affordances live in this sibling.
    const glowEditHtml=tm?(c.glows||[]).map(g0=>{
      const g=tApply(g0,_tier);
      const _a=g.anchor==='corner'?'':'transform:translate(-50%,-50%);';
      return'<div class="glow-edit" data-glowedit="'+escA(g0.id)+'" style="'+escA('position:absolute;top:'+(g.top??'50%')+';left:'+(g.left??'50%')+';'+_glowGeom(g)+_a+'z-index:60;border-radius:'+(g.shape==='wash'?'6px':'50%')+';outline:1px dashed rgba(255,214,120,0.95);')+'"><span class="glow-tag">'+escA(g0.id)+'</span></div>';
    }).join(''):'';
    const lblHtml=(c.labels||[]).map(lbl0=>{const lbl=tApply(lbl0,_tier);const fs=resolveSize(lbl.font_size,_cardW)||'clamp(8px,0.8vw,13px)';const ff=lbl.font_family||'monospace';const fw=lbl.font_weight||'bold';const bg=lbl.background||'';const pad=lbl.padding||'';const br=lbl.border_radius||'';const ts=lbl.text_shadow!==undefined?lbl.text_shadow:'0 1px 3px rgba(0,0,0,0.8)';let st='position:absolute;top:'+lbl.top+';left:'+lbl.left+';z-index:'+(lbl.z_index??6)+';pointer-events:none;font-size:'+fs+';font-family:'+ff+';font-weight:'+fw+';white-space:nowrap;color:var(--roc-label-color,#fff);';if(bg)st+='background:'+bg+';';if(pad)st+='padding:'+pad+';';if(br)st+='border-radius:'+br+';';if(ts)st+='text-shadow:'+ts+';';st+=rocAnimCss(lbl);return'<div class="lbl" data-lbl="'+escA(lbl.id)+'" style="'+escA(''+st+'')+'"></div>';}).join('');
    const grpHtml=(c.groups||[]).filter(g=>g.style).map(g=>{const st=g.style;const vis=this._groupState[g.id]??false;return'<div data-grp-panel="'+escA(g.id)+'" style="'+escA('position:absolute;top:'+(st.top||'0')+';left:'+(st.left||'0')+';width:'+(st.width||'auto')+';height:'+(st.height||'auto')+';z-index:'+(st.z_index||49)+';background:'+(st.background||'transparent')+';border-radius:'+(st.border_radius||'0')+';pointer-events:none;transition:opacity .25s ease,visibility .25s ease;visibility:'+(vis?'visible':'hidden')+';opacity:'+(vis?'1':'0')+';')+'"></div>';}).join('');
    const _wx=c.weather_overlay?(typeof c.weather_overlay==='string'?{entity:c.weather_overlay}:c.weather_overlay):null;
    const wxHtml=_wx?'<div class="layer wx" data-wx style="'+escA('z-index:'+(_wx.z_index??5)+';opacity:0;')+'"></div>':'';
    // Per-room companion strips above/below the image (normal document flow —
    // mobile friendly). Entry: plain card config or {card, height, media: all|mobile|desktop}
    // media: all | mobile | desktop (legacy = any non-mobile) | tier list (e.g. "tablet,ultrawide")
    const _stripShow=function(media){
      if(!media||media==='all')return true;
      if(media==='mobile'||media==='portrait')return _rt==='portrait';
      if(media==='desktop'||media==='landscape')return _rt==='landscape';
      return String(media).split(',').map(function(s){return s.trim();}).indexOf(_rt)>=0;
    };
    const _stripOne=function(list,attr){
      return(list||[]).map(function(cc,ci){
        if(!_stripShow(cc&&cc.media))return'';
        return'<div '+attr+'="'+ci+'" style="'+escA(''+(cc&&cc.height?'height:'+cc.height+';':'')+'overflow:visible;')+'"></div>';
      }).join('');
    };
    const _aboveInner=_stripOne(c.cards_above,'data-above-card');
    const _belowInner=_stripOne(c.cards_below,'data-below-card');
    const _aboveHtml=_aboveInner?'<div style="display:flex;flex-direction:column;gap:6px;padding:6px 6px 0;">'+_aboveInner+'</div>':'';
    const _belowHtml=_belowInner?'<div style="display:flex;flex-direction:column;gap:6px;padding:0 6px 6px;">'+_belowInner+'</div>':'';
    // Light controls — material-slider-card strip with a lux-driven border ring.
    // Sliders mount via card helpers (below); the border colour is set from JS
    // through the card's own CSS variables — no card_mod / Jinja needed.
    this._lcCfg=c.light_controls||null;
    const _lcEnts=lcNormEnts(c.light_controls);
    const _lcCols=(c.light_controls&&c.light_controls.columns)||_lcEnts.length||1;
    const _lcHgt=lcResolveHeight(c.light_controls&&c.light_controls.height,_vt);
    const _lcBgOff=(c.light_controls&&c.light_controls.bg_off)||LC_DEF_BG;
    const _lcNative=!!(c.light_controls&&c.light_controls.style==='native');
    const _lcHass=this._hass;
    const _lcHtml=_lcEnts.length?'<div class="roc-lc'+(_lcNative?' roc-lc-native':'')+'" style="'+escA('display:grid;grid-template-columns:repeat('+_lcCols+',minmax(0,1fr));gap:6px;padding:6px 6px 0;')+'">'+_lcEnts.map(function(e,i){
      if(_lcNative){
        const _st=_lcHass&&_lcHass.states[e.entity];
        const _nm=e.name||(_st&&_st.attributes&&_st.attributes.friendly_name)||e.entity;
        const _ic=e.icon||(lcUsesSlider(e.entity)?'mdi:lightbulb-outline':'mdi:power');
        // the cell is the size container the name-hiding @container rule queries
        return'<div class="roc-lcp-cell"><div class="roc-lcp" data-lcp="'+i+'" tabindex="0" role="button" aria-label="'+escA(_nm)+'" style="'+escA('height:'+_lcHgt+'px;--lcp-h:'+_lcHgt+'px;--lcp-bg:'+(_lcBgOff)+';')+'">'
          +'<div class="roc-lcp-fill" data-lcp-fill></div>'
          +'<span class="roc-lcp-ic"><ha-icon data-lcp-icon icon="'+escA(_ic)+'"></ha-icon></span>'
          +'<span class="roc-lcp-nm">'+escA(_nm)+'</span>'
          +'<span class="roc-lcp-val" data-lcp-val></span>'
          +'</div></div>';
      }
      if(lcUsesSlider(e.entity))return'<div data-lc-card="'+i+'" style="min-width:0;"></div>';
      // on/off toggle pill for switch-like entities — same pill shape + lux ring
      return'<button type="button" class="roc-lctgl" data-lc-toggle="'+i+'" style="'+escA('min-width:0;width:100%;height:'+_lcHgt+'px;border-radius:999px;border:2px solid transparent;background:'+(_lcBgOff)+';color:var(--secondary-text-color);display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;padding:0 8px;font-size:12px;line-height:1;box-sizing:border-box;transition:border-color 0.6s ease-in-out,background 0.3s ease,color 0.3s ease;overflow:hidden;')+'">'
        +'<ha-icon data-lc-ticon icon="mdi:power" style="--mdc-icon-size:16px;flex:0 0 auto;"></ha-icon>'
        +(e.name?'<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">'+escA(e.name)+'</span>':'')
        +'</button>';
    }).join('')+'</div>':'';

    // ---- Cover controls (roleta) — build tap-reveal overlays -------------
    // Minis strip `control:` from every blind already (rocBuildMiniConfig),
    // so _ccList would end up empty anyway — this is defense-in-depth.
    const _ccGhost=_isGhost||_isMini;
    const _ccList=_ccGhost?[]:(c.blinds||[]).map(function(b){return coverControlNorm(tApply(b,_tier),_rt);}).filter(Boolean);
    // A dock needs a placed cover region — otherwise fall back to float so the
    // controller never silently disappears.
    if(!_ccGhost&&!(_lp.place&&_lp.place.cover)){
      let _ccWarned=false;
      _ccList.forEach(function(cc){
        if(cc.placement!=='dock')return;
        cc.placement='float';
        if(!_ccWarned){_ccWarned=true;try{console.warn('[room-overlay-card] cover control placement "dock" but no cover region is placed in the '+_rt+' layout profile — falling back to float (tap-reveal)');}catch(_){}}
      });
    }
    this._ccCfgs=_ccList;
    const _ccPop=_ccList.filter(function(cc){return cc.placement==='float';}).map(function(cc){return coverCtlHtml(cc,_rt==='portrait','float');}).join('');
    const _ccDockHoriz=rocCoverHoriz(_lp);
    const _ccDockHtml=_ccList.filter(function(cc){return cc.placement==='dock';}).map(function(cc){return coverCtlHtml(cc,_ccDockHoriz,'dock');}).join('');
    this._radialMeta={};
    const _allGaugesRC=[...(c.gauges||[]).map(g=>tApply(g,_tier)),...(c.blinds||[]).map(b=>tApply(b,_tier)).flatMap(blindToGaugeConfig)];const gaugeHtml=_allGaugesRC.map(g=>{const bg=g.background||'rgba(0,0,0,0.5)';const br=g.border_radius||'4px';const _gor=g.orientation||'vertical';
    if(_gor==='radial'){
      const arc=Math.max(30,Math.min(360,g.arc??270)),r=42,circ=2*Math.PI*r,arcLen=circ*arc/360;
      const rot=90+(360-arc)/2,th=parseFloat(g.thickness)||10; // a number in the gauge's own 100-unit box; "12px" reads as 12 (7.0.2: it drew NaN)
      this._radialMeta[g.id]={arcLen:arcLen,circ:circ};
      let tgt='';
      if(g.target!==undefined){
        const mn=g.min??0,mx=g.max??100;
        const tp=Math.max(0,Math.min(1,((parseFloat(g.target)||0)-mn)/((mx-mn)||1)));
        const ang=(rot+tp*arc)*Math.PI/180;
        const x1=50+(r-th/2-2)*Math.cos(ang),y1=50+(r-th/2-2)*Math.sin(ang);
        const x2=50+(r+th/2+2)*Math.cos(ang),y2=50+(r+th/2+2)*Math.sin(ang);
        tgt='<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="'+escA(g.target_color||'#fff')+'" stroke-width="2.5" stroke-linecap="round"/>';
      }
      return'<div class="gauge gauge-radial" data-gauge="'+escA(g.id)+'" style="'+escA('position:absolute;top:'+g.top+';left:'+g.left+';width:'+g.width+';height:'+g.height+';z-index:'+(g.z_index??6)+';pointer-events:none;')+'">'
        +'<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block;overflow:visible;">'
        +'<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="'+escA(bg)+'" stroke-width="'+escA(th)+'" stroke-linecap="round" stroke-dasharray="'+arcLen.toFixed(2)+' '+circ.toFixed(2)+'" transform="rotate('+rot+' 50 50)"/>'
        +'<circle class="gfill" cx="50" cy="50" r="'+r+'" fill="none" stroke="white" stroke-width="'+escA(th)+'" stroke-linecap="round" stroke-dasharray="0 '+circ.toFixed(2)+'" transform="rotate('+rot+' 50 50)" style="'+escA('transition:stroke-dasharray '+(g.transition||'0.5s ease')+';')+'"/>'
        +tgt+'</svg></div>';
    }const _ghoriz=_gor==='horizontal'||_gor==='right';const defTr=_ghoriz?'width 0.5s ease':'height 0.5s ease';const tr=g.transition||defTr;let fillSt;if(g._dayNight){const _dtr=g.transition||'height 0.5s ease';const _bgTr=_dtr.replace(/^\S+\s+/,'');fillSt='position:absolute;top:0;left:0;right:0;height:0%;background:transparent;background-repeat:repeat;background-size:100% auto;transition:'+_dtr+',background-position-y '+_bgTr+';';}else if(_gor==='top')fillSt='position:absolute;top:0;left:0;right:0;height:0%;background:white;transition:'+tr+';';else if(_gor==='right')fillSt='position:absolute;top:0;right:0;bottom:0;width:0%;background:white;transition:'+tr+';';else if(_gor==='horizontal')fillSt='position:absolute;top:0;left:0;bottom:0;width:0%;background:white;transition:'+tr+';';else fillSt='position:absolute;bottom:0;left:0;right:0;height:0%;background:white;transition:'+tr+';';return'<div class="gauge" data-gauge="'+escA(g.id)+'" style="'+escA('position:absolute;top:'+g.top+';left:'+g.left+';width:'+g.width+';height:'+g.height+';z-index:'+(g.z_index??6)+';pointer-events:none;background:'+bg+';border:1px solid rgba(255,255,255,0.12);border-radius:'+br+';overflow:hidden;')+'"><div class="gfill" style="'+escA(''+fillSt+'')+'"></div></div>';}).join('');
    // ---- Layout grid: wrap every placed region ---------------------------
    const _regDiv=function(rg,inner){
      const pl=_lp.place&&_lp.place[rg];
      if(!pl)return''; // region not placed in this profile → hidden
      // Empty region (this room has no content for it) → render nothing. Rooms
      // can therefore SHARE a cell (e.g. cards_above + lights on the same row)
      // and 'auto' rows collapse to 0 where a room has no strip. Test mode still
      // shows the cell outline (non-interactive) so the grid stays visible.
      if(!inner&&!tm)return'';
      return'<div class="roc-reg" data-reg="'+rg+'" style="'+escA(''+rocRegionCss(pl)+(inner?'':'pointer-events:none;')+(tm?'outline:1px dashed rgba(255,110,110,0.85);outline-offset:-1px;':'')+'')+'">'+inner+(tm?'<div class="roc-regtag">'+rg+'</div>':'')+'</div>';
    };
    const _regInner={nav:navHtml,cards_above:_aboveHtml,lights:_lcHtml,cards_below:_belowHtml,cover:_ccDockHtml?'<div class="roc-ccdock'+(_ccDockHoriz?' ccd-h':'')+'">'+_ccDockHtml+'</div>':''};
    let _regPost='';
    ['nav','cards_above','lights','cards_below','cover'].forEach(function(rg){_regPost+=_regDiv(rg,_regInner[rg]);});
    const _imgPl=(_lp.place&&_lp.place.image)||{row:1,col:1};
    // image row 'auto' → intrinsic height from the design aspect (refined to the
    // image's natural ratio by _layoutStage once it loads under lock_aspect)
    // Mini: _rootH is 'auto', so the image box needs its own intrinsic size —
    // lock it to the room's design aspect ratio at the fixed reference width
    // (NAV_LIVE_FULL_PLAN.md §6), same mechanism natural-portrait already uses.
    const _wrapAspect=(rocImgAutoRow(_lp)||_naturalRoot||_isMini||c._roc_preview||_isStubCard)?' style="'+escA('height:auto;aspect-ratio:'+(rocRatio(_arResolved)||16/9).toFixed(4)+';')+'"':'';
    const _regPre='<div class="roc-reg" data-reg="image" style="'+escA(''+rocRegionCss(_imgPl)+(tm?'outline:1px dashed rgba(255,110,110,0.85);outline-offset:-1px;':'')+'')+'">';
    // ----- Cockpit sections: panel chrome (v6.8.0) --------------------------
    // One panel node per declared section (COCKPIT_PLAN.md kap.4 asks for a
    // single reused element; N cheap hidden divs toggled by visibility is the
    // same idiom `groups`/`grpHtml`+`_setGrpVis` already use elsewhere in this
    // file, so it stays consistent with the rest of the renderer instead of
    // introducing a second DOM-reuse mechanism). Suppressed for swipe ghosts
    // and nav.live minis, same as vacuum_widgets above.
    const _secList=(_isGhost||_isMini)?[]:this._getSections(cAll).concat(navHtml&&_lp.place&&_lp.place.nav&&rocNsCfg(cAll)||_ovOn&&this._ovPair?[rocNsSection(cAll,this._hass)]:[]);
    const _secOpenId=this._sectionOpen;
    // Auto tiles (v6.10.0): merge `source: auto`+`domain:` entities (from
    // hass.states, deduped against this section's own collected tiles) onto
    // the end of each section's tile list, ONCE per _render() -- never per
    // state tick (kap.4). Cached on the instance so _updateSectionTiles(),
    // the tile click wiring below and _setupTemplates() all iterate the
    // exact same array the DOM was built from (index-stable).
    const _secResolved={};
    _secList.forEach((sx)=>{
      const d=sx.def;
      let tiles=sx.tiles;
      if(d.source==='auto'&&d.domain){
        const already=new Set(tiles.map(function(t){return rocTileDef(t).entity;}).filter(Boolean));
        tiles=tiles.concat(rocAutoTiles(d,this._hass,already));
      }
      _secResolved[d.id]=tiles;
    });
    this._secResolvedTiles=_secResolved;
    // Image tile stage (v6.9.0, D3 scheme b) -- a tiny independent room: its
    // own base image plus absolutely-positioned overlay layers, laid out and
    // animated by the SAME markup shape as a room's own `ovHtml` above (see
    // _updateSectionTiles() for the matching update-time resolvers). Never a
    // nested room-overlay-card (COCKPIT_PLAN.md kap.4).
    const _tileStageHtml=function(td){
      const ovHtmlT=(td.overlays||[]).map(function(ov,oi){
        const _tf=ov.transform;
        const _tfSt=_tf?('transform-origin:'+(_tf.origin||'50% 50%')+';will-change:transform;'+(_tf.perspective?'transform-style:preserve-3d;':'')):'';
        const _tfTr=_tf?(',transform '+(_tf.transition||'0.8s ease')):'';
        return'<div class="roc-tile-ov" data-tile-ov="'+oi+'" style="'+escA('z-index:'+(ov.z_index??oi+1)+';opacity:0;'+_tfSt+'transition:opacity '+(ov.transition??'2s ease')+',filter '+(ov.transition??'2s ease')+_tfTr+';')+'"></div>';
      }).join('');
      const _stageSt=td.image_ratio?('aspect-ratio:'+td.image_ratio+';'):'';
      return'<div class="roc-tile-img-stage" style="'+escA(''+_stageSt+'')+'"><div class="roc-tile-img-base" style="'+escA(''+(td.image?'background-image:url(\''+escUrl(td.image)+'\');':'')+'')+'"></div>'+ovHtmlT+'</div>';
    };
    const _secTileHtml=function(entry,idx){
      const td=rocTileDef(entry);
      const isImg=!!td.image;
      const quickHtml=(td.quick||[]).map(function(q,qi){
        return'<button type="button" data-quick="'+qi+'" title="'+escA(q.name||'')+'"><ha-icon icon="'+escA(q.icon||'mdi:play')+'"></ha-icon></button>';
      }).join('');
      return'<div class="roc-tile'+(isImg?' roc-tile-img':'')+'" data-tile-idx="'+idx+'"'+((td.tap_action||td.hold_action||td.double_tap_action)?' data-tappable tabindex="0" role="button"':'')+'>'
        +(isImg?_tileStageHtml(td):'<div class="roc-tile-icon-wrap"><ha-icon class="roc-tile-icon" data-tile-icon icon="'+escA(td.icon)+'"></ha-icon></div>')
        +'<div class="roc-tile-body">'
          +'<div class="roc-tile-name">'+escA(td.name)+'</div>'
          +'<div class="roc-tile-state" data-tile-state></div>'
          +'<div class="roc-tile-value" data-tile-value></div>'
          +(td.progress?'<div class="roc-tile-progress"><div class="roc-tile-progress-bar" data-tile-progress></div></div>':'')
        +'</div>'
        +(quickHtml?'<div class="roc-tile-quick">'+quickHtml+'</div>':'')
      +'</div>';
    };
    // Degradation (COCKPIT_PLAN.md kap.6): an embedded `card:` source gets its
    // own mount host (wired up like `elements` below); no tiles + no card = an
    // explanatory empty state, never a blank panel.
    const _secPanelBodyHtml=function(sx){
      const d=sx.def;
      if(d._status)return rocNsPanelHtml(cAll);
      const tiles=_secResolved[d.id]||sx.tiles;
      const tilesHtml=tiles.length?tiles.map(_secTileHtml).join(''):'';
      const cardHtml=d.card?'<div class="roc-card-tile-host" data-section-card="'+escA(d.id)+'"></div>':'';
      if(!tilesHtml&&!cardHtml)return'<div class="roc-panel-empty">Nothing here yet — tag an element in this room with <code>section: '+escA(d.id)+'</code>.</div>';
      return tilesHtml+cardHtml;
    };
    const secPanelHtml=!_secList.length?'':(
      '<div class="roc-panel-backdrop'+(_secOpenId?' open':'')+(_rt==='portrait'?' roc-pm':'')+'" data-section-backdrop></div>'
      +_secList.map(function(sx){
        const d=sx.def,isOpen=d.id===_secOpenId,placement=d.placement||'sheet-right',cols=d.columns||2;
        const sizeStyle=d.size?('--roc-panel-size:'+d.size+';'):'';
        // Portrait (phone): every panel covers the whole screen (v6.24.1) —
        // inside the card it was clipped to the image region, often a strip a
        // few hundred px tall. `placement_portrait: inline` keeps the old way.
        const _pm=_rt==='portrait'&&d.placement_portrait!=='inline';
        return'<div class="roc-panel pl-'+escA(placement)+(_pm?' roc-pm':'')+(d.columns?' roc-cols-set':'')+(isOpen?' open':'')+'" data-section-panel="'+escA(d.id)+'" style="'+escA(''+sizeStyle+'--roc-panel-cols:'+cols+';')+'" role="dialog"'+(d.backdrop!==false||placement==='full'||_pm?' aria-modal="true"':'')+' aria-label="'+escA(d.title||d.id)+'">'
          +'<div class="roc-panel-hd">'
            +(d.icon?'<ha-icon icon="'+escA(d.icon)+'"></ha-icon>':'')
            +'<div class="roc-panel-hd-txt"><div class="roc-panel-title">'+escA(d.title||d.id)+'<span class="roc-panel-badge" data-section-badge></span></div>'
            +(d.subtitle?'<div class="roc-panel-subtitle">'+escA(d.subtitle)+'</div>':'')+'</div>'
            +'<button class="roc-panel-close" type="button" aria-label="Close"><ha-icon icon="mdi:close"></ha-icon></button>'
          +'</div>'
          +'<div class="roc-panel-body">'+_secPanelBodyHtml(sx)+'</div>'
        +'</div>';
      }).join('')
    );
    // Persistent nav (v6.23.0): on a room switch (_switchRoom sets _navKeep)
    // whose nav markup is unchanged apart from the active room, the existing
    // strip — thumbnails, chips, live mini cards, nav cards — is carried over
    // into the new DOM instead of being rebuilt; that rebuild (re-mounting
    // up to one full mini card per room) was most of a room switch's cost.
    let _navOld=(this._navKeep&&navHtml&&this._navKey===_navKey&&this.shadowRoot)?this.shadowRoot.querySelector('.roc-nav'):null;
    let _navScroll=_navOld?[_navOld.scrollLeft,_navOld.scrollTop]:null;
    // Overview page (v6.30.0): it shows no strip, so the strip of the room we
    // came from is parked (detached, its minis no longer fed hass) and put back
    // on the way out — leaving the overview costs no re-mount of every mini.
    this._navRestore=null;
    if(!this._navKeep||(this._navStash&&this._navStash.key!==_navKey))this._dropNavStash();
    const _noStrip=_ovOn||(_fpOn&&!_fpLp);
    if(_noStrip&&_navOld){
      this._dropNavStash();
      this._navStash={el:_navOld,key:_navKey,scroll:_navScroll,thumbs:this._navThumbEls,chips:this._navChipEls,cards:this._navCardEls,minis:this._navMiniEls,ro:this._navMiniRo,follow:this._navFollowEl};
      this._navMiniRo=null;this._navMiniEls={};this._navCardEls=[];_navOld=null;_navScroll=null;
    }else if(!_noStrip&&!_navOld&&this._navKeep&&navHtml&&this._navStash&&this._navStash.key===_navKey){
      _navOld=this._navStash.el;_navScroll=this._navStash.scroll||[0,0];this._navRestore=this._navStash;this._navStash=null;
    }
    this._navKey=_navKey;
    this.shadowRoot.innerHTML='<style>:host{display:block;--roc-active-c:var(--roc-active,#ffb35c);--roc-cold-c:var(--roc-cold,#6cb8ff);--roc-alert-c:var(--roc-alert,#ff7a6e);--roc-surface-c:var(--roc-surface,rgba(20,22,26,.85));--roc-border-c:var(--roc-border,rgba(255,255,255,.08));--roc-text-c:var(--roc-text,#f2f3f5);--roc-text-2-c:var(--roc-text-2,#9aa3ad);--roc-chip-bg-c:var(--roc-chip-bg,rgba(10,12,15,.55));}@keyframes roc-pulse{0%,100%{opacity:1}50%{opacity:.25}}@keyframes roc-glow{0%,100%{opacity:1;filter:drop-shadow(0 0 0px var(--roc-ac,transparent))}50%{opacity:.7;filter:drop-shadow(0 0 8px var(--roc-ac,rgba(255,0,0,.6)))}}@keyframes roc-blink{0%,49.9%{opacity:1}50%,100%{opacity:0}}@keyframes roc-gw-flicker{0%,100%{opacity:1}8%{opacity:.72}14%{opacity:.96}22%{opacity:.62}30%{opacity:1}44%{opacity:.8}52%{opacity:.98}66%{opacity:.7}78%{opacity:.93}90%{opacity:.78}}@keyframes roc-gw-pulse{0%,100%{opacity:1}50%{opacity:.62}}@keyframes roc-tf-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}@keyframes roc-tf-spin-x{from{transform:rotateX(0deg)}to{transform:rotateX(360deg)}}@keyframes roc-tf-spin-y{from{transform:rotateY(0deg)}to{transform:rotateY(360deg)}}.glow{pointer-events:none;will-change:opacity;}.glow-fx{pointer-events:none;}.glow-edit{pointer-events:auto;box-sizing:border-box;overflow:visible;-webkit-tap-highlight-color:transparent;}.glow-tag{position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.75);color:#ffd67a;font:600 10px/1.5 monospace;padding:1px 6px;border-radius:6px;white-space:nowrap;pointer-events:none;}@keyframes roc-vac-drive{0%,100%{transform:translateX(0) rotate(0deg)}25%{transform:translateX(-9%) rotate(-7deg)}75%{transform:translateX(9%) rotate(7deg)}}@keyframes roc-vac-ripple{0%{transform:scale(.55);opacity:.9}100%{transform:scale(1.5);opacity:0}}@keyframes roc-vac-duo{0%,40%{background:#f5a623;box-shadow:0 3px 8px rgba(0,0,0,.4),0 0 10px rgba(245,166,35,.6)}50%,90%{background:#03a9f4;box-shadow:0 3px 8px rgba(0,0,0,.4),0 0 10px rgba(3,169,244,.6)}100%{background:#f5a623;box-shadow:0 3px 8px rgba(0,0,0,.4),0 0 10px rgba(245,166,35,.6)}}@keyframes roc-vac-mop{0%,100%{transform:translateX(0)}30%{transform:translateX(-11%)}70%{transform:translateX(11%)}}@keyframes roc-vac-duo-icon{0%,100%{transform:translateX(0) rotate(0deg)}10%{transform:translateX(-9%) rotate(-7deg)}30%{transform:translateX(9%) rotate(7deg)}40%,50%{transform:translateX(0) rotate(0deg)}65%{transform:translateX(-11%) rotate(0deg)}85%{transform:translateX(11%) rotate(0deg)}}@keyframes roc-border-pulse{0%,100%{box-shadow:inset 0 0 0 2px var(--roc-ac,rgba(255,0,0,.8)),inset 0 0 8px var(--roc-ac,rgba(255,0,0,.3))}50%{box-shadow:inset 0 0 0 2px transparent,inset 0 0 0 transparent}}@keyframes roc-border-blink{0%,49.9%{box-shadow:inset 0 0 0 2px var(--roc-ac,rgba(255,0,0,.8))}50%,100%{box-shadow:none}}@keyframes roc-rain{from{background-position:0 0,0 0}to{background-position:-60px 240px,-30px 120px}}@keyframes roc-snow{0%{background-position:0 0,40px 60px,20px 30px}100%{background-position:90px 280px,-50px 340px,110px 240px}}@keyframes roc-snow-heavy{0%{background-position:0 0,30px 40px,15px 20px}100%{background-position:70px 220px,-40px 250px,70px 160px}}@keyframes roc-fog{0%{background-position:0 0,0 0}100%{background-position:340px 0,-260px 0}}@keyframes roc-flash{0%,91.5%,94.2%,100%{opacity:0}92%,92.6%{opacity:.85}93.4%{opacity:.35}}.wx{transition:opacity 1.5s ease;}.wx-rain{background-image:repeating-linear-gradient(var(--roc-rain-angle,105deg),rgba(255,255,255,0.16) 0px,rgba(255,255,255,0.16) 1px,transparent 1px,transparent 26px),repeating-linear-gradient(calc(var(--roc-rain-angle,105deg) - 5deg),rgba(255,255,255,0.10) 0px,rgba(255,255,255,0.10) 1px,transparent 1px,transparent 17px);background-size:60px 240px,30px 120px;animation:roc-rain 0.55s linear infinite;}.wx-rain.wx-heavy{background-size:42px 200px,22px 100px;animation-duration:0.32s;}.wx-snow{background-image:radial-gradient(circle at 50% 50%,rgba(255,255,255,0.95) 0 2.2px,rgba(255,255,255,0.35) 3px,transparent 4.2px),radial-gradient(circle at 50% 50%,rgba(255,255,255,0.85) 0 1.7px,rgba(255,255,255,0.3) 2.4px,transparent 3.4px),radial-gradient(circle at 50% 50%,rgba(255,255,255,0.65) 0 1.2px,transparent 2.4px);background-size:90px 140px,90px 140px,90px 105px;animation:roc-snow 9s linear infinite;}.wx-snow.wx-heavy{background-image:radial-gradient(circle at 50% 50%,rgba(255,255,255,0.95) 0 2.6px,rgba(255,255,255,0.4) 3.6px,transparent 5px),radial-gradient(circle at 50% 50%,rgba(255,255,255,0.85) 0 2px,rgba(255,255,255,0.32) 2.8px,transparent 4px),radial-gradient(circle at 50% 50%,rgba(255,255,255,0.65) 0 1.4px,transparent 2.8px);background-size:70px 110px,70px 105px,55px 70px;animation:roc-snow-heavy 5.5s linear infinite;}.wx-fog{background-image:radial-gradient(ellipse 60% 40% at 30% 55%,rgba(255,255,255,0.22) 0%,transparent 70%),radial-gradient(ellipse 70% 45% at 75% 40%,rgba(255,255,255,0.16) 0%,transparent 70%);background-size:340px 100%,420px 100%;background-repeat:repeat-x;animation:roc-fog 60s linear infinite;}.wx-lightning::after{content:"";position:absolute;inset:0;background:rgba(255,255,255,0.95);opacity:0;animation:roc-flash 7s linear infinite;pointer-events:none;}@keyframes roc-holdfill{to{stroke-dashoffset:0;}}@keyframes roc-holdpop{0%{transform:rotate(-90deg) scale(1);}45%{transform:rotate(-90deg) scale(1.18);}100%{transform:rotate(-90deg) scale(1);}}[data-roc-na="1"]{filter:grayscale(1) brightness(.55);}.roc-hold{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;z-index:300;pointer-events:none;filter:drop-shadow(0 1px 3px rgba(0,0,0,0.55));}.roc-hold svg{width:100%;height:100%;transform:rotate(-90deg);}.roc-hold circle{fill:none;stroke-width:3;}.roc-hold-trk{stroke:rgba(255,255,255,0.22);}.roc-hold-bar{stroke:var(--roc-hold-color,var(--primary-color,#03a9f4));stroke-linecap:round;stroke-dasharray:100.53;stroke-dashoffset:100.53;animation:roc-holdfill var(--roc-hold-dur,500ms) linear forwards;}.roc-hold.done svg{animation:roc-holdpop 0.3s ease;}.roc-hold.done .roc-hold-bar{stroke-dashoffset:0;stroke:var(--roc-hold-done-color,#37d67a);}.roc-gd{position:absolute;background:var(--primary-color,#03a9f4);z-index:998;display:none;pointer-events:none;}.roc-gd-h{left:0;right:0;height:1px;}.roc-gd-v{top:0;bottom:0;width:1px;}.zone,.badge,.ico,.lbl,.gauge,.elcont{transition:opacity .25s ease,visibility .25s ease,transform .25s ease;}ha-card{overflow:hidden;padding:0!important;background:transparent;border-radius:'+br+';display:block;transition:none;}.roc-reg{box-sizing:border-box;}.roc-regtag{position:absolute;top:2px;left:2px;z-index:400;background:rgba(190,45,45,0.85);color:#fff;font:bold 10px monospace;padding:1px 5px;border-radius:4px;pointer-events:none;}.roc-ccdock{display:flex;gap:8px;width:100%;height:100%;padding:6px;box-sizing:border-box;}.roc-ccdock.ccd-h{flex-direction:column;}.wrap{position:relative;width:100%;height:100%;overflow:hidden;}.content{position:absolute;inset:0;overflow:hidden;}.layer{position:absolute;inset:0;background-size:cover;background-position:center;pointer-events:none;}.roc-settle .layer,.roc-settle .glow{transition:none!important;}.zone{position:absolute;outline:none;}.zone:focus-visible,.ico:focus-visible,.lbl:focus-visible,.gauge:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px;}.zlabel{position:absolute;top:2px;left:4px;font-size:10px;color:red;font-weight:bold;pointer-events:none;text-shadow:0 0 3px white;white-space:nowrap;}.badge{position:absolute;z-index:100;display:flex;align-items:center;gap:8px;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);border:1px solid rgba(255,255,255,0.2);border-radius:12px;padding:4px 10px;white-space:nowrap;user-select:none;}.blabel{font-size:12px;color:white;font-weight:500;}.elcont{position:absolute;pointer-events:auto;}.elcont>*:not(.roc-rh){width:100%!important;height:100%!important;display:block;}.vw{display:flex;align-items:center;justify-content:center;border-radius:50%;user-select:none;transition:transform .15s ease;transform:translateZ(0);}.vw:active{transform:scale(.92) translateZ(0);}.vw-bg{position:absolute;inset:0;border-radius:50%;background:rgba(255,255,255,.16);box-shadow:0 3px 8px rgba(0,0,0,.4);transition:background .6s ease,box-shadow .6s ease;}.vw-bg::before{content:"";position:absolute;inset:3px;border-radius:50%;background:rgba(25,25,28,.62);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 1px rgba(255,255,255,.14),inset 0 -2px 4px rgba(0,0,0,.25);transform:translateZ(0);}.vw-rest .vw-bg{background:rgba(255,255,255,.16);}.vw-rest .vw-icon{opacity:.7;}.vw-dry .vw-bg{background:#f5a623;box-shadow:0 3px 8px rgba(0,0,0,.4),0 0 10px rgba(245,166,35,.55);}.vw-dry .vw-icon{animation:roc-vac-drive 1.1s ease-in-out infinite;}.vw-wet .vw-bg{background:#03a9f4;box-shadow:0 3px 8px rgba(0,0,0,.4),0 0 10px rgba(3,169,244,.55);}.vw-wet .vw-bg::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgba(3,169,244,.65);animation:roc-vac-ripple 1.6s ease-out infinite;}.vw-wet .vw-icon{animation:roc-vac-mop 1.8s ease-in-out infinite;}.vw-both .vw-bg{animation:roc-vac-duo 2.4s ease-in-out infinite;}.vw-both .vw-icon{animation:roc-vac-duo-icon 2.4s ease-in-out infinite;}.vw-active .vw-bg{background:rgba(3,169,244,.55);--roc-ac:rgba(3,169,244,.55);animation:roc-glow 2.2s ease-in-out infinite;box-shadow:0 3px 8px rgba(0,0,0,.4),0 0 10px rgba(3,169,244,.4);}.vw-error .vw-bg{background:#e74c3c;box-shadow:0 3px 8px rgba(0,0,0,.4),0 0 12px rgba(231,76,60,.65);}.vw-error .vw-icon{animation:roc-blink 1s step-end infinite;}.vw-count{position:absolute;top:-4px;right:-4px;min-width:16px;height:16px;padding:0 3px;border-radius:8px;background:#e74c3c;color:#fff;font:bold 10px/16px sans-serif;text-align:center;z-index:3;pointer-events:none;box-shadow:0 0 0 2px rgba(0,0,0,.6);}.ico.ico-ring{display:none;position:absolute;inset:-3px;border-radius:50%;z-index:3;pointer-events:none;background:conic-gradient(var(--roc-active-c) 0 var(--p,0%),rgba(255,255,255,.14) var(--p,0%) 100%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 3px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 3px));}.ico-badge{position:absolute;top:-4px;right:-4px;z-index:4;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:var(--roc-active-c);color:#1a1206;font-size:11px;font-weight:700;line-height:18px;text-align:center;pointer-events:none;}.ico-badge:empty{display:none;}.roc-lcp-cell{min-width:0;container-type:inline-size;}.roc-lcp{position:relative;box-sizing:border-box;width:100%;border-radius:999px;border:2px solid var(--roc-border-c);background:var(--lcp-bg,#16191d);overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 12px 0 3px;color:var(--roc-text-c);font-size:13px;line-height:1;cursor:pointer;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;transition:border-color .6s ease-in-out;}.roc-lcp.unavailable{opacity:.5;}.roc-lcp-fill{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--lcp-col,rgba(255,179,92,.55));transition:width .3s ease,background-color .4s ease;pointer-events:none;}.roc-lcp.dragging .roc-lcp-fill{transition:none;}.roc-lcp-ic{position:relative;flex:none;width:calc(min(var(--lcp-h,30px) - 8px,34px));height:calc(min(var(--lcp-h,30px) - 8px,34px));border-radius:50%;display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.18);color:var(--roc-text-2-c);box-sizing:border-box;--mdc-icon-size:calc(min(var(--lcp-h,30px) - 8px,34px) * .6);}.roc-lcp.on .roc-lcp-ic{background:var(--lcp-solid,#ffb35c);border-color:transparent;color:#1a1206;}.roc-lcp-nm{position:relative;flex:1;min-width:0;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.roc-lcp-val{position:relative;flex:none;font-variant-numeric:tabular-nums;color:var(--roc-text-2-c);}.roc-lcp.on .roc-lcp-val{color:var(--roc-text-c);font-weight:500;}.roc-lcp:focus-visible{outline:2px solid var(--roc-text-c);outline-offset:2px;}@container (max-width:120px){.roc-lcp-nm{display:none;}.roc-lcp{justify-content:space-between;}}.roc-navchip{background:var(--roc-chip-bg-c);border-radius:4px;padding:1px 5px;}.roc-nav.roc-dim .roc-thumb:not([data-act]){opacity:.8;}.roc-nav.roc-dim .roc-thumb:hover{opacity:1;}.ico-chip{box-shadow:0 3px 8px rgba(0,0,0,.4);}.ico.ico-chip::before{content:"";position:absolute;inset:0;border-radius:50%;background:rgba(255,255,255,.16);}.ico.ico-chip::after{content:"";position:absolute;inset:3px;border-radius:50%;background:rgba(25,25,28,.62);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 1px rgba(255,255,255,.14),inset 0 -2px 4px rgba(0,0,0,.25);}'+CC_CSS+'.roc-panel-backdrop{position:absolute;inset:0;z-index:400;background:rgba(0,0,0,0.45);opacity:0;visibility:hidden;transition:opacity .25s ease,visibility .25s ease;}@media (prefers-reduced-motion:reduce){*:not(.roc-hold):not(.roc-hold *){animation:none!important;}.roc-panel,.roc-panel-backdrop,.content{transition:none!important;}.roc-panel.pl-sheet-right,.roc-panel.pl-sheet-bottom{transform:none!important;}}.roc-panel-backdrop.open{opacity:1;visibility:visible;}.roc-panel{position:absolute;z-index:401;background:var(--card-background-color,#1c1c1c);color:var(--primary-text-color,#fff);box-shadow:0 8px 30px rgba(0,0,0,0.5);display:flex;flex-direction:column;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .25s ease,visibility .25s ease,transform .25s ease;}.roc-panel.open{opacity:1;visibility:visible;pointer-events:auto;}.roc-panel.roc-pm[data-section-panel]{position:fixed;inset:0;width:auto;height:auto;max-height:none;border-radius:0;transform:translateY(14px);padding-bottom:env(safe-area-inset-bottom,0px);}.roc-panel.roc-pm.open[data-section-panel]{transform:none;}.roc-panel-backdrop.roc-pm{position:fixed;}.roc-panel.pl-sheet-right{top:0;right:0;bottom:0;width:min(var(--roc-panel-size,420px),92%);border-radius:12px 0 0 12px;transform:translateX(14px);}.roc-panel.pl-sheet-right.open{transform:translateX(0);}.roc-panel.pl-sheet-bottom{left:0;right:0;bottom:0;max-height:min(var(--roc-panel-size,80%),86%);border-radius:12px 12px 0 0;transform:translateY(14px);}.roc-panel.pl-sheet-bottom.open{transform:translateY(0);}.roc-panel.pl-full{inset:0;border-radius:0;}.roc-panel.pl-dialog{top:50%;left:50%;width:min(var(--roc-panel-size,620px),92%);max-height:80%;border-radius:12px;transform:translate(-50%,-46%);}.roc-panel.pl-dialog.open{transform:translate(-50%,-50%);}.roc-panel-hd{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--divider-color,rgba(255,255,255,0.12));flex:none;}.roc-panel-hd>ha-icon{--mdc-icon-size:22px;color:var(--primary-color,#03a9f4);flex:none;}.roc-panel-hd-txt{flex:1;min-width:0;}.roc-panel-title{font-size:15px;font-weight:600;display:flex;align-items:center;gap:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.roc-panel-subtitle{font-size:12px;color:var(--secondary-text-color);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.roc-panel-badge{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--roc-active-c);color:#1a1206;font-size:11px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;flex:none;}.roc-panel-badge:empty{display:none;}.roc-panel-close{background:none;border:none;color:var(--primary-text-color,#fff);cursor:pointer;padding:4px;flex:none;border-radius:50%;display:flex;-webkit-tap-highlight-color:transparent;}.roc-panel-body{flex:1;overflow-y:auto;padding:14px 16px;display:grid;gap:10px;grid-template-columns:repeat(var(--roc-panel-cols,2),minmax(0,1fr));align-content:start;}@media (max-width:640px){.roc-panel:not(.roc-cols-set) .roc-panel-body{grid-template-columns:1fr;}}.roc-panel-empty,.roc-panel-notice{grid-column:1/-1;font-size:13px;color:var(--secondary-text-color);text-align:center;padding:22px 8px;}.roc-panel-notice{border:1px dashed var(--divider-color,rgba(255,255,255,0.2));border-radius:8px;}.roc-panel-notice a{color:var(--primary-color,#03a9f4);}.roc-tile{position:relative;display:flex;gap:10px;align-items:center;background:var(--secondary-background-color,rgba(255,255,255,0.06));border-radius:10px;padding:10px;cursor:pointer;-webkit-tap-highlight-color:transparent;text-align:left;}.roc-tile.unavailable{opacity:0.55;}.roc-tile:not([data-tappable]){cursor:default;}.roc-tile-icon-wrap{flex:none;width:38px;height:38px;border-radius:50%;background:rgba(127,127,127,0.16);display:flex;align-items:center;justify-content:center;}.roc-tile-icon-wrap ha-icon{--mdc-icon-size:20px;color:var(--roc-icon-color,inherit);}.roc-tile-img{flex-direction:column;align-items:stretch;}.roc-tile-img-stage{position:relative;width:100%;aspect-ratio:4/3;border-radius:8px;overflow:hidden;background:rgba(127,127,127,0.12);flex:none;}.roc-tile-img-base{position:absolute;inset:0;background-size:cover;background-position:center;}.roc-tile-ov{position:absolute;inset:0;background-size:cover;background-position:center;pointer-events:none;}.roc-tile-icon.tia-spin{animation:roc-tf-spin 2.2s linear infinite;}.roc-tile-icon.tia-pulse{animation:roc-pulse 2s ease-in-out infinite;}.roc-tile-icon.tia-blink{animation:roc-blink 1s step-end infinite;}.roc-tile-body{min-width:0;flex:1;}.roc-tile-name{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.roc-tile-state{font-size:12px;color:var(--secondary-text-color);min-height:14px;}.roc-tile-state.ts-run{color:var(--roc-active-c);font-weight:500;}.roc-tile.is-active{box-shadow:inset 0 0 0 1px var(--roc-active-c);}.roc-tile.is-active .roc-tile-progress-bar{background:var(--roc-active-c);}.roc-tile-state.ts-done{color:#37d67a;}.roc-tile-value{font-size:12px;margin-top:2px;}.roc-tile-value:empty{display:none;}.roc-tile-progress{height:4px;border-radius:2px;background:rgba(127,127,127,0.25);margin-top:6px;overflow:hidden;}.roc-tile-progress-bar{height:100%;background:var(--primary-color,#03a9f4);width:0%;transition:width .5s ease;}.roc-tile-quick{display:flex;flex-direction:column;gap:4px;flex:none;}.roc-tile-img .roc-tile-quick{flex-direction:row;flex-wrap:wrap;justify-content:center;margin-top:2px;}.roc-tile-quick button{background:rgba(127,127,127,0.18);border:none;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;color:inherit;cursor:pointer;--mdc-icon-size:15px;}.roc-card-tile-host{border-radius:10px;overflow:hidden;grid-column:1/-1;}'+(_ovAny||_fpAny?ROC_OV_CSS+ROC_OV2_CSS+ROC_ME_CSS+ROC_NS_CSS+ROC_SC_CSS+ROC_HG_CSS:'')+(_fpAny?ROC_FP_CSS+ROC_FPD_CSS:'')+(_ovAny&&rocSigAny(cAll)?ROC_SIG_CSS:'')+'</style>'+(this._rocExtraCss?'<style class="roc-xcss">'+this._rocExtraCss+'</style>':'')+'<ha-card style="'+escA('height:'+_rootH+';')+'"><div class="roc-grid" style="'+escA(''+rocGridCss(_lp,(cAll.layout&&cAll.layout.gap)||'')+'')+'">'+_regPre+'<div class="wrap"'+_wrapAspect+'><div class="content"'+(_ovOn||_fpOn?' style="position:absolute;inset:0;"':'')+'><div class="layer base" style="'+escA(''+(c.base_image?'background-image:url(\''+escUrl(c.base_image)+'\');':'')+'transition:filter '+(c.filter_transition??'2s ease')+';will-change:filter,transform;transform:translateZ(0);')+'"></div>'+_ovHtml+glowHtml+ovHtml+wxHtml+grpHtml+zHtml+bHtml+icoHtml+vwHtml+glowEditHtml+lblHtml+gaugeHtml+_ccPop+(tm?'<div class="tm-info" style="position:absolute;top:6px;left:6px;z-index:200;background:rgba(0,0,0,0.72);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:6px;padding:4px 8px;font-size:11px;font-weight:bold;font-family:monospace;line-height:1.35;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);user-select:none;pointer-events:none;">&#128208; '+Math.round(this._vpW())+'&#215;'+Math.round(this._vpH())+'<br><span style="font-weight:normal;opacity:0.85;">profile: '+_rt+'</span></div><button class="tm-flip" style="'+escA('position:absolute;top:6px;right:6px;z-index:200;background:'+(this._testFlipped?'rgba(220,80,0,0.9)':'rgba(0,0,0,0.72)')+';color:#fff;border:1px solid rgba(255,255,255,0.35);border-radius:6px;padding:4px 12px;font-size:11px;font-weight:bold;cursor:pointer;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);user-select:none;letter-spacing:0.04em;')+'">&#8644; '+(this._testFlipped?'FLIPPED':'FLIP')+'</button>'+(c._roc_studio?'':'<button class="tm-prof" style="'+escA('position:absolute;top:6px;right:96px;z-index:200;background:'+(this._profFlipped?'rgba(30,90,160,0.92)':'rgba(0,0,0,0.72)')+';color:#fff;border:1px solid rgba(255,255,255,0.35);border-radius:6px;padding:4px 12px;font-size:11px;font-weight:bold;cursor:pointer;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);user-select:none;letter-spacing:0.04em;')+'">&#8645; '+_rt.toUpperCase()+'</button>')+''+(c._roc_preview||c._roc_studio?'':'<button class="tm-studio" title="Open the full-screen Room Card Studio" style="position:absolute;top:38px;right:96px;z-index:200;background:rgba(40,70,140,0.88);color:#fff;border:1px solid rgba(255,255,255,0.35);border-radius:6px;padding:4px 12px;font-size:11px;font-weight:bold;cursor:pointer;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);user-select:none;letter-spacing:0.04em;">&#9998; Studio</button><button class="tm-save" style="position:absolute;top:38px;right:6px;z-index:200;background:rgba(20,100,20,0.82);color:#fff;border:1px solid rgba(255,255,255,0.35);border-radius:6px;padding:4px 12px;font-size:11px;font-weight:bold;cursor:pointer;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);user-select:none;letter-spacing:0.04em;">&#128190; Save</button>'):'')+'</div>'+secPanelHtml+'</div>'+(tm?'<div class="roc-regtag">image</div>':'')+'</div>'+_regPost+'</div></ha-card>';

    // Structural refs the layout engine measures every pass — cached here
    // (see _elWrap/_elContent/_elCard) instead of re-queried per call.
    this._contentEl=this.shadowRoot.querySelector('.content');
    if(this._config&&this._config._roc_mini&&this._miniScale>0)this._hqRefresh(); // v6.25.0: a re-render re-wrote the base URL
    this._wrapEl=this.shadowRoot.querySelector('.wrap');
    this._cardEl=this.shadowRoot.querySelector('ha-card');
    const content=this._contentEl;
    this._baseEl=this.shadowRoot.querySelector('.base');
    // 8.0.0: the photo and its layers take their state at once after a render (a studio edit, a
    // rotation): their filter / opacity transitions ran from the unfiltered, transparent start and
    // the room flashed bright for the transition's length. The class goes after the first _update().
    if(content)content.classList.add('roc-settle');
    this._tmInfoEl=tm?this.shadowRoot.querySelector('.tm-info'):null;
    this._wxEl=this.shadowRoot.querySelector('[data-wx]');
    // Corner badges & test-mode controls must pin to the VISIBLE box (.wrap),
    // not to .content — under lock_aspect .content is a larger cover-stage that
    // overflows the box, so bottom/top-anchored chips would fall off-screen.
    const _wrapBox=this.shadowRoot.querySelector('.wrap');
    if(_wrapBox)this.shadowRoot.querySelectorAll('.content > .badge, .content > .tm-info, .content > .tm-flip, .content > .tm-prof, .content > .tm-studio, .content > .tm-save').forEach(function(el){_wrapBox.appendChild(el);});
    // ---- Nav wiring -------------------------------------------------------
    let _navReused=false,_navScrollTodo=null;
    if(_navOld){
      const _navNew=this.shadowRoot.querySelector('.roc-nav');
      if(_navNew){
        _navNew.replaceWith(_navOld);
        // The kept strip lost its scroll position on re-insertion. Restored at the end of this render
        // (7.0.5): setting it here laid out the whole new room once more, mid-render.
        _navScrollTodo=[_navOld,_navScroll];
        _navReused=true;
        const _nr=this._navRestore;this._navRestore=null;
        if(_nr){
          if(this._navMiniRo)this._navMiniRo.disconnect();
          this._navThumbEls=_nr.thumbs;this._navChipEls=_nr.chips;this._navCardEls=_nr.cards;this._navMiniEls=_nr.minis;this._navMiniRo=_nr.ro;this._navFollowEl=_nr.follow;
          // Fresh states reach the parked minis after the switch's own frames
          // (a zoom out of the overview must not share them with 6 mini updates).
          const _nself=this,_nm=this._navMiniEls,_nc=this._navCardEls;
          const _npush=function(){if(_nself._ovAnim){setTimeout(_npush,150);return;}if(!_nself._hass)return;for(const _k in _nm)try{_nm[_k].el.hass=_nself._hass;}catch(_){}for(const _ce of _nc)try{_ce.hass=_nself._hass;}catch(_){}};
          setTimeout(_npush,300);
        }
        this._navSetActive(this._roomIdx);
      }
    }
    if(!_navReused){
    this._navThumbEls={};this._navChipEls=[];this._navCardEls=[];this._navFollowEl=null;
    if(this._navMiniRo){this._navMiniRo.disconnect();this._navMiniRo=null;}
    this._navMiniEls={};
    if(navStyle!=='none'){
      const navSelf=this;
      this.shadowRoot.querySelectorAll('[data-nav-room]').forEach(function(btn){
        btn.addEventListener('click',function(e){
          e.stopPropagation();
          const ri=parseInt(btn.dataset.navRoom);
          navSelf._switchRoom(ri,ri>navSelf._roomIdx?1:(ri<navSelf._roomIdx?-1:0),true);
        });
        btn.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();btn.click();}});
      });
      if(navStyle==='thumbnails'){
        cAll.rooms.forEach(function(r,ri){
          navSelf._navThumbEls[ri]=navSelf.shadowRoot.querySelector('[data-thumb="'+ri+'"]');
          const chipCont=navSelf.shadowRoot.querySelector('[data-thumb-chips="'+ri+'"]');
          if(!chipCont)return;
          (r.chips||navCfg.chips||[]).slice(0,3).forEach(function(chCfg){
navSelf._navChipInto(chipCont,chCfg,r);
          });
        });
      }
      // nav.live: 'full' OR 'custom' — mount one persistent, non-interactive
      // mini <room-overlay-card> per thumbnail (NAV_LIVE_FULL_PLAN.md §5/§6/
      // §13). Fixed reference width, aspect-derived height (see _isMini/
      // _rootH/_wrapAspect above) — then a shared ResizeObserver scales the
      // whole thing to fit its thumb box, so every mini keeps the SAME font/
      // icon/gauge proportions no matter each room's own aspect_ratio. Both
      // tiers share this entire mount/scale mechanism unchanged — only
      // rocBuildMiniConfig's content differs: both tiers honor nav_mini per
      // §13, but with opposite defaults (custom opt-in, full opt-out —
      // v6.15.0).
      if(_navLiveReal){
        const _wRef=(navCfg.mini&&Number(navCfg.mini.width_ref))||480;
        cAll.rooms.forEach(function(r,ri){
          const host=navSelf.shadowRoot.querySelector('[data-thumb-mini="'+ri+'"]');
          if(!host)return;
          const _mrec=navSelf._mountMini(host,ri,_wRef); // shared with overview tiles
          if(_mrec)navSelf._navMiniEls[ri]=_mrec;
        });
        if(window.ResizeObserver){
          const _miniMap=navSelf._navMiniEls;
          // Fit: width-fit, top-anchored (as always) — unless the thumb is
          // TALLER than the width-fitted mini (narrow thumbs: a phone strip, a
          // 3-column nav.rows grid), which used to leave an empty band under
          // the room. Then cover by height, centred horizontally (v6.25.0).
          // Both the thumb AND the mini are observed: the mini only gets its
          // real height after its first render.
          const _fit=function(rec){
            const w=rec.thumb.clientWidth||0,h=rec.thumb.clientHeight||0,mh=rec.el.offsetHeight||0;
            let sc=w>0?w/rec.widthRef:0,tx=0;
            if(sc>0&&mh>0&&h>mh*sc+0.5){sc=h/mh;tx=(w-rec.widthRef*sc)/2;}
            rec.el.style.transform=sc>0?((tx?'translateX('+tx.toFixed(2)+'px) ':'')+'scale('+sc+')'):'';
            rec.el._miniScale=sc; // v6.25.0: HQ thumbnail images need the real drawn size
            if(sc>0&&rec.el._hqRefresh)rec.el._hqRefresh();
          };
          navSelf._navMiniRo=new ResizeObserver(function(entries){
            for(const en of entries){
              for(const _ri in _miniMap){const rec=_miniMap[_ri];if(rec&&(rec.thumb===en.target||rec.el===en.target))_fit(rec);}
            }
          });
          for(const _ri in this._navMiniEls){
            const rec=this._navMiniEls[_ri];
            const _thumbHost=navSelf.shadowRoot.querySelector('[data-thumb="'+_ri+'"]');
            if(_thumbHost&&rec){rec.thumb=_thumbHost;navSelf._navMiniRo.observe(_thumbHost);navSelf._navMiniRo.observe(rec.el);}
          }
        }
      }
      // Custom HA cards embedded in the nav strip
      const _navEls=this._navCardEls;
      (navCfg.cards||[]).forEach(function(cc,ci){
        const host=navSelf.shadowRoot.querySelector('[data-nav-card="'+ci+'"]');
        if(!host)return;
        const cardCfg=cc&&cc.card?cc.card:cc;
        if(!cardCfg||!cardCfg.type)return;
        // The strip outlives a render (kept on a room switch, parked on a page without one), so its
        // cards belong to it: their own pool scope — a header / element with the same configuration
        // must not take them out of the kept strip — and no render-generation check: a card that
        // finishes after a switch still goes to the strip's own list (parked or not).
        const wrapEl=navSelf._haCard(cardCfg,function(el){
          _navEls.push(el);
          if(navSelf._hass)try{el.hass=navSelf._hass;}catch(_){}
        },'nav');
        if(wrapEl)host.appendChild(wrapEl);
      });
      this._navFollowEl=this.shadowRoot.querySelector('[data-nav-follow]');
      if(this._navFollowEl){
        const fbSelf=this;
        this._navFollowEl.addEventListener('click',function(e){e.stopPropagation();fbSelf._followNow();});
      }
    }
    } // !_navReused
    // Overview page wiring (cards, pills, tiles, minis) — after the nav block,
    // which resets _navChipEls that the tiles' info chips register into.
    if(_ovOn&&_ovMeta)this._ovWire(_ovMeta,_gen);
    else{this._ovTiles=null;this._ovSig=null;this._ovPills=null;this._ovThumbs=null;this._ovCardEls=[];this._ovMiniEls={};if(this._ovMiniRo){this._ovMiniRo.disconnect();this._ovMiniRo=null;}rocOvDrop2(this);this._ovSt=null;this._ovWx=null;this._ovPair=false;rocHereStop(this,true);}
    rocNsWire(this); // 8.6.0: the state of the home and the sky in the strip
    if(this._sectionOpen===ROC_NS)rocScPanel(this,true); // 8.8.0: rendered again while it is open
    if(_fpOn)this._fpMount(_gen);else this._fpDrop();
    if(_fpOn){const _fb=this.shadowRoot.querySelector('[data-fp-ban]'),_self=this;if(_fb)_fb.addEventListener('click',function(){rocHpOpen(_self);});} // 7.3.0: the pause banner opens the house panel
    // Mount companion strip cards (above/below the image)
    this._stripCardEls=[];
    const stSelf=this;
    const _mountStrip=function(list,attr){
      (list||[]).forEach(function(cc,ci){
        const host=stSelf.shadowRoot.querySelector('['+attr+'="'+ci+'"]');
        if(!host)return;
        const cardCfg=cc&&cc.card?cc.card:cc;
        if(!cardCfg||!cardCfg.type)return;
        const w=stSelf._haCard(cardCfg,function(el){
          if(stSelf._renderGen!==_gen)return; // stale render
          stSelf._stripCardEls.push(el);
          if(stSelf._hass)try{el.hass=stSelf._hass;}catch(_){}
        });
        if(w)host.appendChild(w);
      });
    };
    _mountStrip(c.cards_above,'data-above-card');
    _mountStrip(c.cards_below,'data-below-card');
    // Mount light-controls sliders (material-slider-card) + wire the lux ring.
    // Switch-like entities have no [data-lc-card] host (they render a toggle
    // pill instead), so the querySelector below simply skips them.
    this._lcEls=[];this._lcPrevCol=null;this._lcToggles=[];this._lcPills=[];
    if(_lcEnts.length){
      const lcSelf=this;
      const _bgOff=_lcBgOff;
      _lcEnts.forEach(function(e,i){
        const host=lcSelf.shadowRoot.querySelector('[data-lc-card="'+i+'"]');
        if(!host)return;
        const cardCfg={type:'custom:material-slider-card',entity:e.entity,control_type:'light',colorize:true,height:_lcHgt,border_width:'2px',border_style:'solid'};
        if(e.name)cardCfg.name=e.name;
        const w=lcSelf._haCard(cardCfg,function(el){
          if(lcSelf._renderGen!==_gen)return;
          const _icol=(lcSelf._hass&&lcSelf._lcCfg)?lcBorderColor(lcSelf._hass.states[lcSelf._lcCfg.lux_sensor]?.state,lcSelf._lcCfg):'';
          const _stEl=lcSelf._injectLcStyle(el,_bgOff,_icol);
          lcSelf._lcEls.push({el:el,entity:e.entity,styleEl:_stEl,bgOff:_bgOff});
          try{el.style.width='100%';}catch(_){}
          if(lcSelf._hass){try{el.hass=lcSelf._hass;}catch(_){}}
        });
        if(w)host.appendChild(w);
      });
      // Wire on/off toggle pills (switch, input_boolean, fan…) — they share the
      // lux ring + bg_off look; state + ring colour are reflected in _update().
      _lcEnts.forEach(function(e,i){
        if(lcUsesSlider(e.entity))return;
        const btn=lcSelf.shadowRoot.querySelector('[data-lc-toggle="'+i+'"]');
        if(!btn)return;
        btn.addEventListener('click',function(ev){
          ev.stopPropagation();
          if(lcSelf._hass)try{lcSelf._hass.callService('homeassistant','toggle',{entity_id:e.entity});}catch(_){}
        });
        lcSelf._lcToggles.push({el:btn,entity:e.entity,icon:btn.querySelector('[data-lc-ticon]'),bgOff:_bgOff});
      });
      // Native pills (style: native, v6.17.0)
      this._lcPills=[];
      _lcEnts.forEach(function(e,i){
        const el=lcSelf.shadowRoot.querySelector('[data-lcp="'+i+'"]');
        if(!el)return;
        const rec={el:el,entity:e.entity,cfg:e,fill:el.querySelector('[data-lcp-fill]'),val:el.querySelector('[data-lcp-val]'),icon:el.querySelector('[data-lcp-icon]'),userUntil:0};
        lcSelf._lcPills.push(rec);
        lcSelf._wireLcPill(rec);
      });
      // Match toggle-pill height to the ACTUAL rendered slider height — material-
      // slider-card renders its own box, so a shared px value can still differ
      // visually. Measuring the mounted slider guarantees parity. Retried because
      // the slider mounts async via card helpers.
      if(this._lcToggles.length){
        const _syncSelf=this,_sg=_gen;
        const _sy=function(){if(_syncSelf._renderGen===_sg)_syncSelf._syncLcToggleHeights();};
        // rAF = fast path only; the setTimeout retries below are the
        // background-tab-safe guarantee (rAF never fires in hidden tabs)
        if(typeof requestAnimationFrame!=='undefined')requestAnimationFrame(_sy);
        setTimeout(_sy,140);setTimeout(_sy,450);
      }
    }
    // ---- Cover controls (roleta) — mount interactions -----------------------
    this._ccEls={};
    if(this._ccCfgs&&this._ccCfgs.length&&!c._roc_ghost){
      const ccSelf=this;const _ccMobM=(_vt==='portrait');
      this._ccCfgs.forEach(function(cc){
        const root=ccSelf.shadowRoot.querySelector('.roc-cc[data-cc="'+escSel(cc.id)+'"]');
        if(!root)return;
        const _mode=root.dataset.ccMode||'float';
        const _horiz=_mode==='dock'?rocCoverHoriz(ccSelf._lp):_ccMobM; // dock: grid-derived (html already carries cc-h)
        root.style.touchAction='none';
        root.addEventListener('pointerdown',function(e){e.stopPropagation();});
        const rec={cfg:cc,root:root,horiz:_horiz,mode:_mode,
          pct:root.querySelector('[data-cc-pct]'),fill:root.querySelector('[data-cc-fill]'),
          thumb:root.querySelector('[data-cc-thumb]'),rail:root.querySelector('[data-cc-rail]'),
          stop:root.querySelector('[data-cc-stop]'),up:root.querySelector('[data-cc-up]'),
          down:root.querySelector('[data-cc-down]'),
          presets:[].slice.call(root.querySelectorAll('[data-cc-preset]')),_userHold:0};
        ccSelf._ccEls[cc.id]=rec;
        const call=function(svc,data){const h=ccSelf._hass;if(!h)return;h.callService('cover',svc,Object.assign({entity_id:cc.entity},data||{}));};
        const guard=function(fn){return function(e){e.stopPropagation();if(ccSelf._config&&ccSelf._config.test_mode)return;rec._userHold=Date.now();fn();};};
        if(rec.up)rec.up.addEventListener('click',guard(function(){call('open_cover');}));
        if(rec.down)rec.down.addEventListener('click',guard(function(){call('close_cover');}));
        if(rec.stop)rec.stop.addEventListener('click',guard(function(){call('stop_cover');}));
        rec.presets.forEach(function(pb){pb.addEventListener('click',guard(function(){call('set_cover_position',{position:parseInt(pb.dataset.pos,10)||0});}));});
        if(rec.rail)ccSelf._attachCoverRail(rec);
        const anchor=ccSelf.shadowRoot.querySelector('[data-gauge="__bl_'+escSel(cc.id)+'"]');
        if(anchor&&_mode==='float'){anchor.style.pointerEvents='auto';anchor.style.cursor='pointer';
          anchor.addEventListener('click',function(e){e.stopPropagation();ccSelf._toggleCoverPop(cc.id);});}
      });
      if(!this._ccOutsideBound){
        this._ccOutsideBound=true;const obSelf=this;
        this.shadowRoot.addEventListener('pointerdown',function(e){
          const path=e.composedPath?e.composedPath():[];
          for(const n of path){if(n&&n.classList&&(n.classList.contains('roc-cc')||(n.dataset&&typeof n.dataset.gauge==='string'&&n.dataset.gauge.indexOf('__bl_')===0)))return;}
          for(const k in(obSelf._ccEls||{})){if(obSelf._ccEls[k].mode!=='dock')obSelf._ccEls[k].root.style.display='none';}
        },true);
      }
    }
    // ---- Finger-attached room drag (filmstrip feel) -------------------------
    if(Array.isArray(cAll.rooms)&&cAll.rooms.length>1&&!tm){
      const wrapSw=this.shadowRoot.querySelector('.wrap');
      if(wrapSw){
        this._wrapTA='pan-y';wrapSw.style.touchAction='pan-y';
        if(!this._dragBound){this._dragBound=true;this._attachRoomDrag();} // once, on the card itself, like the wheel
      }
      // ---- Mouse-wheel room switching (nav.wheel) -------------------------
      // One listener on the card element itself, bound once (not on the shadow
      // root: Chrome only treats wheel events as cancelable over an ELEMENT with
      // a non-passive listener). It survives every re-render,
      // so a touchpad swipe that is still running while the next room renders
      // (or while an overview transition hides the image region) keeps being
      // caught — before v6.31.0 those events reached the page and Chrome turned
      // them into a browser Back swipe (left the dashboard view).
      if(navCfg.wheel&&!this._wheelBound){this._wheelBound=true;this.addEventListener('wheel',this._onWheel.bind(this),{passive:false});}
    }
    if(this._wxEl&&_wx&&_wx.angle!==undefined)this._wxEl.style.setProperty('--roc-rain-angle',typeof _wx.angle==='number'?_wx.angle+'deg':String(_wx.angle));
    this._ovEls={};
    for(const ov of(c.overlays||[])){this._ovEls[ov.id]=this.shadowRoot.querySelector('[data-ov="'+escSel(ov.id)+'"]');}
    this._glowEls={};this._glowFxEls={};
    for(const g of(c.glows||[])){
      const gel=this.shadowRoot.querySelector('[data-glow="'+escSel(g.id)+'"]');
      if(!gel)continue;
      this._glowEls[g.id]=gel;
      this._glowFxEls[g.id]=gel.querySelector('.glow-fx');
    }
    this._glowEditEls={};
    for(const g of(c.glows||[])){
      const ge=this.shadowRoot.querySelector('[data-glowedit="'+escSel(g.id)+'"]');
      if(ge)this._glowEditEls[g.id]=ge;
    }
    this._grpPanelEls={};
    for(const g of(c.groups||[])){if(g.style)this._grpPanelEls[g.id]=this.shadowRoot.querySelector('[data-grp-panel="'+escSel(g.id)+'"]');}
    this._zoneEls={};
    for(const z of(c.zones||[])){
      const el=this.shadowRoot.querySelector('[data-z="'+escSel(z.id)+'"]');
      if(!el)continue;this._zoneEls[z.id]=el;
      if(z.tap_action||z.hold_action||z.double_tap_action)
        this._addZoneListeners(el,z.tap_action,z.hold_action,z.double_tap_action,z.hold_delay,z.entity);
      if(z.slider&&z.slider.entity&&!tm)this._attachSlider(el,z);
    }
    this._biconEls={};this._blabelEls={};this._bcontEls={};
    for(const b of(c.badges||[])){
      this._biconEls[b.id]=this.shadowRoot.querySelector('[data-bi="'+escSel(b.id)+'"]');
      this._blabelEls[b.id]=this.shadowRoot.querySelector('[data-bl="'+escSel(b.id)+'"]');
      const bel=this.shadowRoot.querySelector('[data-b="'+escSel(b.id)+'"]');
      this._bcontEls[b.id]=bel;
      if(bel&&(b.tap_action||b.hold_action||b.double_tap_action))
        this._addZoneListeners(bel,b.tap_action,b.hold_action,b.double_tap_action,b.hold_delay,b.entity);
    }
    this._icoEls={};this._icoIconEls={};
    for(const ico of(c.icons||[])){
      const el=this.shadowRoot.querySelector('[data-ico="'+escSel(ico.id)+'"]');
      if(!el)continue;this._icoEls[ico.id]=el;
      // Cache the inner <ha-icon> alongside its container (same pattern as
      // _biconEls/_blabelEls for badges). _update() used to re-query this per
      // icon per tick — 20 icons meant 20 querySelector calls on every state
      // change, for a node that cannot change between renders.
      this._icoIconEls[ico.id]=el.querySelector('ha-icon,svg[data-icoicon]'); // 7.9.3: a lens button may draw an SVG
      if(ico.tap_action||ico.hold_action||ico.double_tap_action)this._addZoneListeners(el,ico.tap_action,ico.hold_action,ico.double_tap_action,ico.hold_delay,ico.entity);
    }
    this._vwEls={};this._vwBgEls={};this._vwIconEls={};this._vwCountEls={};
    for(const vw of(c.vacuum_widgets||[])){
      const el=this.shadowRoot.querySelector('[data-vw="'+escSel(vw.id)+'"]');
      if(!el)continue;
      this._vwEls[vw.id]=el;
      this._vwBgEls[vw.id]=this.shadowRoot.querySelector('[data-vwbg="'+escSel(vw.id)+'"]');
      this._vwIconEls[vw.id]=this.shadowRoot.querySelector('[data-vwi="'+escSel(vw.id)+'"]');
      this._vwCountEls[vw.id]=this.shadowRoot.querySelector('[data-vwc="'+escSel(vw.id)+'"]');
      if(vw.tap_action||vw.hold_action||vw.double_tap_action)
        this._addZoneListeners(el,vw.tap_action,vw.hold_action,vw.double_tap_action,vw.hold_delay,vw.entity);
    }
    this._lblEls={};this._sortedLblGrads={};
    for(const lbl of(c.labels||[])){
      this._lblEls[lbl.id]=this.shadowRoot.querySelector('[data-lbl="'+escSel(lbl.id)+'"]');
      if(lbl.color_gradient)this._sortedLblGrads[lbl.id]=lbl.color_gradient.slice().sort((a,b)=>a.value-b.value);
      const lel=this._lblEls[lbl.id];
      if(lel&&!_isMini&&(lbl.tap_action||lbl.hold_action||lbl.double_tap_action)){
        lel.style.pointerEvents='auto';lel.style.cursor='pointer';
        lel.setAttribute('tabindex','0');lel.setAttribute('role','button');
        this._addZoneListeners(lel,lbl.tap_action,lbl.hold_action,lbl.double_tap_action,lbl.hold_delay,lbl.entity);
      }
    }
    this._sortedBmFg=c.brightness_model?.filter_gradient?.length?c.brightness_model.filter_gradient.slice().sort((a,b)=>a.value-b.value):null;
    this._gaugeEls={};this._gaugeFills={};this._sortedGrads={};this._blindGaugeCfgs=(c.blinds||[]).map(b=>tApply(b,_tier)).flatMap(blindToGaugeConfig);for(const g of(c.gauges||[])){this._gaugeEls[g.id]=this.shadowRoot.querySelector('[data-gauge="'+escSel(g.id)+'"]');if(this._gaugeEls[g.id])this._gaugeFills[g.id]=this._gaugeEls[g.id].querySelector('.gfill');if(g.color_gradient)this._sortedGrads[g.id]=g.color_gradient.slice().sort((a,b)=>a.value-b.value);}for(const bg of this._blindGaugeCfgs){this._gaugeEls[bg.id]=this.shadowRoot.querySelector('[data-gauge="'+escSel(bg.id)+'"]');if(this._gaugeEls[bg.id])this._gaugeFills[bg.id]=this._gaugeEls[bg.id].querySelector('.gfill');if(bg.color_gradient)this._sortedGrads[bg.id]=bg.color_gradient.slice().sort((a,b)=>a.value-b.value);}
    // Gauges with actions become interactive (default stays pointer-events: none)
    // 7.0.5: a blind's own actions — except where a float cover control owns the tap (it reveals the controller)
    const _ccFloat={};for(const cc of(this._ccCfgs||[]))if(cc.placement==='float')_ccFloat['__bl_'+cc.id]=true;
    for(const g of[...(c.gauges||[]),...this._blindGaugeCfgs]){
      const gel=this._gaugeEls[g.id];
      if(gel&&!_isMini&&!_ccFloat[g.id]&&(g.tap_action||g.hold_action||g.double_tap_action)){
        gel.style.pointerEvents='auto';gel.style.cursor='pointer';
        gel.setAttribute('tabindex','0');gel.setAttribute('role','button');
        this._addZoneListeners(gel,g.tap_action,g.hold_action,g.double_tap_action,g.hold_delay,g.entity);
      }
    }
    this._cardEls={};this._contEls={};
    for(const el0 of(c.elements||[])){
      const el=tApply(el0,_tier);
      const cont=document.createElement('div');
      cont.className='elcont';cont.setAttribute('data-el',el.id);
      const _elVPos=el.bottom!==undefined?'bottom:'+el.bottom+';':'top:'+(el.top||'0')+';';
      const _elH=el.height?('height:'+el.height+';'):(el.bottom!==undefined?'height:auto;':'height:auto;');
      cont.style.cssText=_elVPos+'left:'+el.left+';width:'+el.width+';'+_elH+'z-index:'+(el.z_index??4)+';overflow:'+(el.overflow??'hidden')+';border-radius:'+(el.border_radius??'0')+';'+(el.background?'background:'+el.background+';':'')+(_isMini?'pointer-events:none;':'')+(tm?'outline:2px dashed blue;':'');
      if(tm)cont.title='[element] '+el.id;
      // 8.1.0: the weather window is part of the picture — a tap or a swipe on it belongs to the room
      if(rocIsWx(el)){cont.style.setProperty('--roc-window-radius','0');if(!tm)cont.style.pointerEvents='none';}
      const self=this,elId=el.id;
      const wrap=this._haCard(el.card,function(cardEl){
        if(self._renderGen!==_gen)return; // stale render
        self._cardEls[elId]=cardEl;
        if(self._hass)try{cardEl.hass=self._hass;}catch(_){}
      });
      if(wrap)cont.appendChild(wrap);
      this._contEls[el.id]=cont;if(content)content.appendChild(cont);
    }
    const hacard=this.shadowRoot.querySelector('ha-card');
    if(hacard&&c.tap_action){
      hacard.addEventListener('click',e=>{
        if(!e.composedPath().some(n=>n.classList?.contains('zone')||n.classList?.contains('elcont')||n.classList?.contains('ico')||n.classList?.contains('badge')||n.classList?.contains('tm-flip')||n.classList?.contains('tm-save')||n.classList?.contains('tm-studio')||n.classList?.contains('roc-panel')||n.classList?.contains('roc-panel-backdrop')))this._exec(c.tap_action,e);
      });
    }
    if(tm){
      // Alignment guide lines for drag snapping
      const _gdc=this.shadowRoot.querySelector('.content');
      this._gdH=document.createElement('div');this._gdH.className='roc-gd roc-gd-h';
      this._gdV=document.createElement('div');this._gdV.className='roc-gd roc-gd-v';
      if(_gdc){_gdc.appendChild(this._gdH);_gdc.appendChild(this._gdV);}
      const flipBtn=this.shadowRoot.querySelector('.tm-flip');
      if(flipBtn){
        const self=this;
        flipBtn.addEventListener('click',function(e){
          e.stopPropagation();e.preventDefault();
          self._testFlipped=!self._testFlipped;
          flipBtn.style.background=self._testFlipped?'rgba(220,80,0,0.9)':'rgba(0,0,0,0.72)';
          flipBtn.innerHTML=self._testFlipped?'&#8644; FLIPPED':'&#8644; FLIP';
          self._update();
        });
      }
      const profBtn=this.shadowRoot.querySelector('.tm-prof');
      if(profBtn){
        const pfSelf=this;
        profBtn.addEventListener('click',function(e){
          e.stopPropagation();e.preventDefault();
          pfSelf._profFlipped=!pfSelf._profFlipped;
          pfSelf._rendered=false;pfSelf._render();
        });
      }
      const studioBtn=this.shadowRoot.querySelector('.tm-studio');
      if(studioBtn){
        const stSelf=this;
        studioBtn.addEventListener('click',function(e){
          e.stopPropagation();e.preventDefault();
          studioBtn.disabled=true;
          rocOpenStudio({from:'dashboard',card:stSelf,hass:stSelf._hass})
            .catch(function(err){studioBtn.textContent='\u26A0 '+((err&&err.message)||String(err));studioBtn.style.background='rgba(160,60,20,0.92)';})
            .then(function(){studioBtn.disabled=false;});
        });
      }
      const saveBtn=this.shadowRoot.querySelector('.tm-save');
      if(saveBtn){
        const self=this;
        saveBtn.addEventListener('click',function(e){
          e.stopPropagation();e.preventDefault();
          const cfg=Object.assign({type:'custom:room-overlay-card'},self._config);
          // Always relay via editor if open
          window.dispatchEvent(new CustomEvent('roc-pos-update',{detail:{config:cfg}}));

          function _showOverlay(reason){
            const existing=self.shadowRoot.querySelector('.tm-cfg-ov');
            if(existing){existing.remove();return;}
            // _yaml.s() is the embedded js-yaml dumper (v6.22.0), so this is
            // real YAML, matching the "paste in YAML editor" instruction below.
            const txt=_yaml.s(cfg);
            const ov=document.createElement('div');
            ov.className='tm-cfg-ov';
            ov.style.cssText='position:absolute;inset:0;z-index:500;background:rgba(0,0,0,0.88);display:flex;flex-direction:column;padding:10px;box-sizing:border-box;';
            const hdr=document.createElement('div');
            hdr.style.cssText='display:flex;flex-direction:column;gap:4px;margin-bottom:6px;';
            const hdr1=document.createElement('div');
            hdr1.style.cssText='display:flex;justify-content:space-between;align-items:center;';
            hdr1.innerHTML='<span style="color:#fff;font-size:11px;font-weight:bold;">&#128190; Config — Ctrl+A, Ctrl+C, then paste in YAML editor</span><button style="background:none;border:1px solid rgba(255,255,255,0.4);color:#fff;border-radius:4px;padding:2px 8px;cursor:pointer;font-size:12px;">&#x2715;</button>';
            hdr.appendChild(hdr1);
            if(reason){const hdr2=document.createElement('div');hdr2.style.cssText='color:#faa;font-size:10px;';hdr2.textContent='Auto-save failed: '+reason;hdr.appendChild(hdr2);}
            hdr1.querySelector('button').addEventListener('click',function(ev){ev.stopPropagation();ov.remove();});
            const ta=document.createElement('textarea');
            ta.value=txt;ta.readOnly=true;
            ta.style.cssText='flex:1;width:100%;background:#111;color:#aef;border:1px solid rgba(255,255,255,0.15);border-radius:4px;font-family:monospace;font-size:11px;padding:8px;box-sizing:border-box;resize:none;';
            ov.appendChild(hdr);ov.appendChild(ta);
            self.shadowRoot.querySelector('.content').appendChild(ov);
            ta.focus();ta.select();
            if(navigator.clipboard)navigator.clipboard.writeText(txt).catch(function(){});
            try{document.execCommand('copy');}catch(_){}
            ov.addEventListener('click',function(ev){if(ev.target===ov)ov.remove();});
          }

          // Direct HA Lovelace save via WebSocket (storage mode only)
          const _callWS=self._hass&&(typeof self._hass.callWS==='function'?self._hass.callWS.bind(self._hass):null)||(self._hass&&self._hass.connection&&typeof self._hass.connection.sendMessagePromise==='function'?self._hass.connection.sendMessagePromise.bind(self._hass.connection):null);
          if(_callWS){
            // Extract dashboard url_path and view key from current URL
            // e.g. /lovelace/2  →  urlPath=null, viewKey='2'
            // e.g. /my-dash/living-room  →  urlPath='my-dash', viewKey='living-room'
            const _parts=window.location.pathname.split('/').filter(Boolean);
            const _urlPath=_parts[0]==='lovelace'?null:(_parts[0]||null);
            _callWS({type:'lovelace/config',url_path:_urlPath})
              .then(function(lc){
                const nc=rocClone(lc);
                const key=cfgKey(self._config);
                // Search the WHOLE dashboard (every view + section + nesting),
                // not just the URL's view — navigation/room switches make the URL
                // view unreliable. card_id keeps the match unambiguous.
                const matches=[];
                function _walk(cards){
                  if(!Array.isArray(cards))return;
                  for(let i=0;i<cards.length;i++){
                    const card=cards[i];if(!card)continue;
                    if(card.type==='custom:room-overlay-card'&&cfgKey(card)===key)matches.push({arr:cards,idx:i});
                    if(card.cards)_walk(card.cards);
                    if(card.card)_walk([card.card]);
                    if(Array.isArray(card.sections))card.sections.forEach(function(sec){_walk(sec&&sec.cards);});
                  }
                }
                (nc.views||[]).forEach(function(v){
                  _walk(v.cards);
                  if(Array.isArray(v.sections))v.sections.forEach(function(sec){_walk(sec&&sec.cards);});
                });
                if(!matches.length)throw new Error('card not found in dashboard (key: '+key+')');
                if(matches.length>1)throw new Error(matches.length+' matching cards — set a unique card_id to disambiguate');
                // 7.0.0-beta.4: never overwrite a change made elsewhere (another tab, the studio,
                // HA's editor) since this card was loaded — the YAML is offered instead
                const _was=matches[0].arr[matches[0].idx];
                if(self._rocRaw&&JSON.stringify(_was)!==JSON.stringify(self._rocRaw))throw new Error('the card was changed elsewhere since this page loaded — copy the YAML, or reload and edit again');
                matches[0].arr[matches[0].idx]=Object.assign({},self._config,{type:'custom:room-overlay-card'});
                return _callWS({type:'lovelace/config/save',url_path:_urlPath,config:nc});
              })
              .then(function(){
                saveBtn.innerHTML='&#10003; Saved!';saveBtn.style.background='rgba(0,140,0,0.9)';
                setTimeout(function(){saveBtn.innerHTML='&#128190; Save';saveBtn.style.background='rgba(20,100,20,0.82)';},2500);
              })
              .catch(function(err){
                const reason=(err&&(err.code||err.message))||String(err);
                console.warn('[room-overlay-card] Direct save failed:',reason);
                _showOverlay(reason);
              });
          } else {
            _showOverlay('hass.callWS not available');
          }
        });
      }
      // Drag & drop — zones, icons, labels
      const _dpFire=(nc)=>{
        this._config=nc;
        this._posOut(Object.assign({type:'custom:room-overlay-card'},nc));
      };
      for(const z of(c.zones||[])){
        const el=this._zoneEls[z.id];if(!el)continue;
        el.style.cursor='grab';
        this._makeDraggable(el,(top,left)=>{
          const nc=rocClone(this._config);
          const zc=this._roomArr(nc,'zones').find(x=>x.id===z.id);if(zc){zc.top=top;zc.left=left;}
          _dpFire(nc);this._update();
        });
      }
      for(const ico of(c.icons||[])){
        const el=this._icoEls[ico.id];if(!el)continue;
        el.style.cursor='grab';
        this._makeDraggable(el,(top,left)=>{
          const nc=rocClone(this._config);
          const ic=this._roomArr(nc,'icons').find(x=>x.id===ico.id);if(ic){ic.top=top;ic.left=left;}
          _dpFire(nc);this._update();
        });
      }
      for(const vw of(c.vacuum_widgets||[])){
        const el=this._vwEls[vw.id];if(!el)continue;
        el.style.cursor='grab';
        this._makeDraggable(el,(top,left)=>{
          const nc=rocClone(this._config);
          const vc=this._roomArr(nc,'vacuum_widgets').find(x=>x.id===vw.id);if(vc){vc.top=top;vc.left=left;}
          _dpFire(nc);this._update();
        });
      }
      for(const g of(c.glows||[])){
        const el=this._glowEditEls[g.id];if(!el)continue;
        const gl=this._glowEls[g.id];
        el.style.cursor='grab';
        this._makeDraggable(el,(top,left)=>{
          if(gl){gl.style.top=top;gl.style.left=left;}   // the light follows the box live
          const nc=rocClone(this._config);
          const gc=this._roomArr(nc,'glows').find(x=>x.id===g.id);if(gc){gc.top=top;gc.left=left;}
          _dpFire(nc);this._update();
        });
        this._makeGlowResizable(el,g.shape,(width,height)=>{
          if(gl){gl.style.width=width;if(height)gl.style.height=height;}
          const nc=rocClone(this._config);
          const gc=this._roomArr(nc,'glows').find(x=>x.id===g.id);
          if(gc){
            if(height){gc.width=width;gc.height=height;delete gc.size;}
            else{gc.size=width;delete gc.width;delete gc.height;}
          }
          _dpFire(nc);this._update();
        });
      }
      for(const lbl of(c.labels||[])){
        const el=this._lblEls[lbl.id];if(!el)continue;
        el.style.pointerEvents='auto';el.style.cursor='grab';
        this._makeDraggable(el,(top,left)=>{
          const nc=rocClone(this._config);
          const lc=this._roomArr(nc,'labels').find(x=>x.id===lbl.id);if(lc){lc.top=top;lc.left=left;}
          _dpFire(nc);this._update();
        });
      }
      // Gauges and blinds move by dragging their body (v6.42.0)
      for(const g of(c.gauges||[])){
        const el=this._gaugeEls[g.id];if(!el)continue;
        el.style.pointerEvents='auto';el.style.cursor='grab'; // gauges ignore the pointer outside Edit mode
        this._makeDraggable(el,(top,left)=>{
          const nc=rocClone(this._config);
          const gc=this._roomArr(nc,'gauges').find(x=>x.id===g.id);if(gc){gc.top=top;gc.left=left;}
          _dpFire(nc);this._update();
        });
      }
      for(const b of(c.blinds||[])){
        const el=this._gaugeEls['__bl_'+b.id];if(!el)continue;
        el.style.pointerEvents='auto';el.style.cursor='grab';
        this._makeDraggable(el,(top,left)=>{
          const nc=rocClone(this._config);
          const bc=this._roomArr(nc,'blinds').find(x=>x.id===b.id);if(bc){bc.top=top;bc.left=left;}
          _dpFire(nc);this._update();
        });
        this._makeResizable(el,(top,left,width,height)=>{
          const nc=rocClone(this._config);
          const bc=this._roomArr(nc,'blinds').find(x=>x.id===b.id);if(bc){bc.top=top;bc.left=left;bc.width=width;bc.height=height;}
          _dpFire(nc);this._update();
        });
      }
      // Resize handles — zones, elements, gauges
      for(const z of(c.zones||[])){
        const el=this._zoneEls[z.id];if(!el)continue;
        this._makeResizable(el,(top,left,width,height)=>{
          const nc=rocClone(this._config);
          const zc=this._roomArr(nc,'zones').find(x=>x.id===z.id);if(zc){zc.top=top;zc.left=left;zc.width=width;zc.height=height;}
          _dpFire(nc);this._update();
        });
      }
      for(const elCfg of(c.elements||[])){
        const cont=this._contEls[elCfg.id];if(!cont)continue;
        this._makeResizable(cont,(top,left,width,height)=>{
          const nc=rocClone(this._config);
          const ec=this._roomArr(nc,'elements').find(x=>x.id===elCfg.id);if(ec){ec.top=top;ec.left=left;ec.width=width;ec.height=height;}
          _dpFire(nc);this._update();
        });
        // the body is the embedded card itself (it stays usable), so it moves by a grip (v6.42.0)
        const grip=document.createElement('div');
        grip.className='roc-rh roc-grip';grip.title='Drag to move';
        grip.style.cssText='position:absolute;top:-14px;left:calc(50% - 14px);width:28px;height:12px;border-radius:6px;background:var(--primary-color,#03a9f4);border:2px solid #fff;box-sizing:border-box;z-index:1001;cursor:move;display:none;touch-action:none;';
        cont.appendChild(grip);
        this._makeDraggable(grip,(top,left)=>{
          const nc=rocClone(this._config);
          const ec=this._roomArr(nc,'elements').find(x=>x.id===elCfg.id);if(ec){ec.top=top;ec.left=left;}
          _dpFire(nc);this._update();
        },cont);
      }
      for(const g of(c.gauges||[])){
        const el=this._gaugeEls[g.id];if(!el)continue;
        this._makeResizable(el,(top,left,width,height)=>{
          const nc=rocClone(this._config);
          const gc=this._roomArr(nc,'gauges').find(x=>x.id===g.id);if(gc){gc.top=top;gc.left=left;gc.width=width;gc.height=height;}
          _dpFire(nc);this._update();
        });
      }
      // Keyboard nudge — click to select, arrows to nudge, Escape to deselect
      const _tmOutline=(type)=>type==='zone'?'3px solid red':(type==='glow'?'1px dashed rgba(255,214,120,0.95)':'');
      const _selectTM=(el,type,id,ev)=>{
        if(this._selectedTM){this._selectedTM.el.style.outline=_tmOutline(this._selectedTM.type);this._selectedTM.el.style.outlineOffset='';}
        this.shadowRoot.querySelectorAll('.roc-rh').forEach(function(h){h.style.display='none';}); // hide every resize handle
        el.style.outline='2px dashed var(--primary-color,#03a9f4)';
        el.style.outlineOffset='2px';
        el.querySelectorAll('.roc-rh').forEach(function(h){h.style.display='block';}); // show only the selected element's handles
        this._selectedTM={el,type,id};
        // studio: open it in the inspector; Shift / Ctrl / ⌘ = add to (or remove from) a multi-selection
        if(!_selSilent&&typeof this._rocSelSink==='function')try{this._rocSelSink(type,id,{add:!!(ev&&(ev.shiftKey||ev.ctrlKey||ev.metaKey))});}catch(_){}
      };
      let _selSilent=false;
      const _deselectTM=()=>{if(this._selectedTM){this._selectedTM.el.style.outline=_tmOutline(this._selectedTM.type);this._selectedTM.el.style.outlineOffset='';this._selectedTM.el.querySelectorAll('.roc-rh').forEach(function(h){h.style.display='none';});this._selectedTM=null;if(!_selSilent&&typeof this._rocSelSink==='function')try{this._rocSelSink(null,null);}catch(_){}}};
      // Studio (v6.42.0): select / deselect from outside (outline, inspector) without echoing
      // back through _rocSelSink. Returns false when the element is not on the canvas.
      const _tmEl=(type,id)=>{
        if(type==='blind')return this._gaugeEls['__bl_'+id]||null;
        const m={zone:this._zoneEls,icon:this._icoEls,label:this._lblEls,gauge:this._gaugeEls,element:this._contEls,glow:this._glowEditEls,vacuum_widget:this._vwEls}[type];
        return m&&m[id]||null;
      };
      // Studio multi-selection (v6.43.0): the other selected elements get a dashed outline
      // (the primary one keeps its handles); _rocBox reports where an element is drawn, in % of
      // the image, for align / distribute.
      this._rocMarked=[];
      this._rocMark=(list)=>{
        (this._rocMarked||[]).forEach(function(m){if(m.el!==(self2._selectedTM&&self2._selectedTM.el)){m.el.style.outline=_tmOutline(m.type);m.el.style.outlineOffset='';}});
        this._rocMarked=[];
        (list||[]).forEach((x)=>{const el=_tmEl(x.type,x.id);if(!el||(this._selectedTM&&this._selectedTM.el===el))return;el.style.outline='2px dashed rgba(3,169,244,0.75)';el.style.outlineOffset='2px';this._rocMarked.push({el:el,type:x.type});});
      };
      const self2=this;
      this._rocBox=(type,id)=>{
        const el=_tmEl(type,id),cont=this.shadowRoot.querySelector('.content');
        if(!el||!cont)return null;
        const cr=cont.getBoundingClientRect(),r=el.getBoundingClientRect();
        if(!(cr.width>0&&cr.height>0))return null;
        return{t:(r.top-cr.top)/cr.height*100,l:(r.left-cr.left)/cr.width*100,h:r.height/cr.height*100,w:r.width/cr.width*100};
      };
      this._rocSelect=(type,id)=>{
        _selSilent=true;
        try{
          if(!type){_deselectTM();return true;}
          const el=_tmEl(type,id);if(!el){_deselectTM();return false;}
          _selectTM(el,type,id);return true;
        }finally{_selSilent=false;}
      };
      let _nudgeTimer=null;
      const _nudgeFn=(e)=>{
        if(!this._selectedTM)return;
        if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape'].includes(e.key))return;
        // keys typed into a field (the editor, the studio's inspector) are not nudges (v6.42.0)
        const _kt=e.composedPath?e.composedPath()[0]:e.target;
        if(_kt&&(/^(INPUT|TEXTAREA|SELECT)$/.test(_kt.tagName||'')||_kt.isContentEditable))return;
        if(e.key==='Escape'){_deselectTM();return;}
        e.preventDefault();
        const step=e.shiftKey?0.1:1;
        const {el,type,id}=this._selectedTM;
        let top=parseFloat(el.style.top)||0,left=parseFloat(el.style.left)||0;
        if(e.key==='ArrowUp')top=Math.max(0,top-step);
        else if(e.key==='ArrowDown')top=Math.min(98,top+step);
        else if(e.key==='ArrowLeft')left=Math.max(0,left-step);
        else if(e.key==='ArrowRight')left=Math.min(98,left+step);
        el.style.top=top.toFixed(1)+'%';el.style.left=left.toFixed(1)+'%';
        if(type==='glow'){const _gl=this._glowEls[id];if(_gl){_gl.style.top=el.style.top;_gl.style.left=el.style.left;}}
        clearTimeout(_nudgeTimer);
        _nudgeTimer=setTimeout(()=>{
          const nc=rocClone(this._config);
          const arr=type==='zone'?this._roomArr(nc,'zones'):type==='icon'?this._roomArr(nc,'icons'):type==='label'?this._roomArr(nc,'labels'):type==='element'?this._roomArr(nc,'elements'):type==='gauge'?this._roomArr(nc,'gauges'):type==='vacuum_widget'?this._roomArr(nc,'vacuum_widgets'):type==='glow'?this._roomArr(nc,'glows'):type==='blind'?this._roomArr(nc,'blinds'):null;
          const item=(arr||[]).find(x=>x.id===id);
          if(item){item.top=el.style.top;item.left=el.style.left;}
          _dpFire(nc);
        },200);
      };
      this._tmKeyHandler=_nudgeFn;
      document.addEventListener('keydown',_nudgeFn);
      // v6.44.0: no text selection / native drag-and-drop on the edit canvas. A Shift-click (add
      // to the selection) used to extend a text selection over the labels; the next drag then
      // started the browser's own drag of that text and the element never moved (Chromium 15x).
      const _tmCont=this.shadowRoot.querySelector('.content');
      if(_tmCont){
        _tmCont.style.userSelect='none';_tmCont.style.webkitUserSelect='none';
        _tmCont.addEventListener('mousedown',(e)=>{if(e.shiftKey||e.ctrlKey||e.metaKey){const t=e.composedPath()[0];if(!(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||'')))e.preventDefault();}},true);
        _tmCont.addEventListener('dragstart',(e)=>{e.preventDefault();},true);
      }
      // Click to select (capture phase — fires before drag suppression and zone tap actions)
      for(const z of(c.zones||[])){
        const el=this._zoneEls[z.id];if(!el)continue;
        el.addEventListener('click',(e)=>{e.stopImmediatePropagation();e.preventDefault();_selectTM(el,'zone',z.id,e);},true);
      }
      for(const ico of(c.icons||[])){
        const el=this._icoEls[ico.id];if(!el)continue;
        el.addEventListener('click',(e)=>{e.stopImmediatePropagation();e.preventDefault();_selectTM(el,'icon',ico.id,e);},true);
      }
      for(const vw of(c.vacuum_widgets||[])){
        const el=this._vwEls[vw.id];if(!el)continue;
        el.addEventListener('click',(e)=>{e.stopImmediatePropagation();e.preventDefault();_selectTM(el,'vacuum_widget',vw.id,e);},true);
      }
      for(const g of(c.glows||[])){
        const el=this._glowEditEls[g.id];if(!el)continue;
        el.addEventListener('click',(e)=>{e.stopImmediatePropagation();e.preventDefault();_selectTM(el,'glow',g.id,e);},true);
      }
      for(const lbl of(c.labels||[])){
        const el=this._lblEls[lbl.id];if(!el)continue;
        el.addEventListener('click',(e)=>{e.stopImmediatePropagation();e.preventDefault();_selectTM(el,'label',lbl.id,e);},true);
      }
      for(const elCfg of(c.elements||[])){
        const el=this._contEls[elCfg.id];if(!el)continue;
        el.addEventListener('click',(e)=>{e.stopImmediatePropagation();e.preventDefault();_selectTM(el,'element',elCfg.id,e);},true);
      }
      for(const g of(c.gauges||[])){
        const el=this._gaugeEls[g.id];if(!el)continue;
        el.addEventListener('click',(e)=>{e.stopImmediatePropagation();e.preventDefault();_selectTM(el,'gauge',g.id,e);},true);
      }
      for(const b of(c.blinds||[])){
        const el=this._gaugeEls['__bl_'+b.id];if(!el)continue;
        el.addEventListener('click',(e)=>{e.stopImmediatePropagation();e.preventDefault();_selectTM(el,'blind',b.id,e);},true);
      }
      // Click on card background → deselect
      const _hacard=this.shadowRoot.querySelector('ha-card');
      if(_hacard)_hacard.addEventListener('click',_deselectTM);
      // Draw-to-create: drag on an empty area sketches a new zone
      const drawSelf=this;
      let _dwBox=null,_dwJustDrew=false;
      content.addEventListener('click',function(ce){if(_dwJustDrew){ce.stopImmediatePropagation();ce.preventDefault();}},true);
      content.addEventListener('mousedown',function(e){
        if(e.button!==0)return;
        const t=e.target;
        if(!(t===content||(t.classList&&t.classList.contains('layer'))))return; // only empty areas
        const rect=content.getBoundingClientRect();
        const sx=e.clientX,sy=e.clientY;
        function mv(ev){
          if(!_dwBox){
            if(Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)<8)return;
            _dwBox=document.createElement('div');
            _dwBox.style.cssText='position:absolute;border:2px dashed var(--primary-color,#03a9f4);background:rgba(3,169,244,0.12);z-index:997;pointer-events:none;';
            content.appendChild(_dwBox);
          }
          _dwBox.style.left=((Math.min(sx,ev.clientX)-rect.left)/rect.width*100)+'%';
          _dwBox.style.top=((Math.min(sy,ev.clientY)-rect.top)/rect.height*100)+'%';
          _dwBox.style.width=(Math.abs(ev.clientX-sx)/rect.width*100)+'%';
          _dwBox.style.height=(Math.abs(ev.clientY-sy)/rect.height*100)+'%';
        }
        function up(){
          document.removeEventListener('mousemove',mv);document.removeEventListener('mouseup',up);
          if(!_dwBox)return;
          const l=parseFloat(_dwBox.style.left),tp=parseFloat(_dwBox.style.top),w=parseFloat(_dwBox.style.width),h=parseFloat(_dwBox.style.height);
          _dwBox.remove();_dwBox=null;
          _dwJustDrew=true;setTimeout(function(){_dwJustDrew=false;},300);
          if(w<2||h<2)return; // too small — ignore accidental drags
          const nc=rocClone(drawSelf._config);
          const dwZones=drawSelf._roomArrNew(nc,'zones');
          let n=dwZones.length+1,id='zone_'+n;
          while(dwZones.some(function(z){return z.id===id;})){n++;id='zone_'+n;}
          dwZones.push({id:id,top:tp.toFixed(1)+'%',left:l.toFixed(1)+'%',width:w.toFixed(1)+'%',height:h.toFixed(1)+'%'});
          drawSelf._config=nc;
          drawSelf._posOut(Object.assign({type:'custom:room-overlay-card'},nc));
          drawSelf._rendered=false;drawSelf._render();
        }
        document.addEventListener('mousemove',mv);document.addEventListener('mouseup',up);
      });
    }
    if(c.zoom&&!tm){
      const wrapEl=this.shadowRoot.querySelector('.wrap');
      if(wrapEl&&content)this._attachZoom(wrapEl,content);
    }
    // Parallax tilt — pointer-driven (and device orientation where allowed).
    // Mutually exclusive with zoom (both own the content transform).
    if(c.parallax&&!tm&&!c.zoom&&!rocReducedMotion()){
      const wrapPx=this.shadowRoot.querySelector('.wrap');
      if(wrapPx&&content)this._attachParallax(wrapPx,content);
    }
    this._wireVisibility();
    this._wireLayoutObservers();
    this._layoutRootHeight(); // first paint: direct & synchronous (no flash)
    this._layoutFitWrap();
    this._layoutStage();
    // One late-settling re-pin: fonts/images can land after first paint
    // WITHOUT any DOM mutation or resize we observe. (v5.0: the second 1.2s
    // timer is gone — everything it covered is now caught by _pvMo or the
    // state-update piggyback.)
    const _lrSelf=this;
    clearTimeout(this._rootHT1);
    this._rootHT1=setTimeout(function(){_lrSelf._requestPin('post-render-settle');},250);
    // Change detection: the ACTIVE room (merged view) drives full updates;
    // entities that only affect nav thumbnails/chips go into a cheaper
    // nav-only set (see _schedule) so busy sensors in other rooms don't
    // re-run the whole update pass.
    const _ex=this._extractEntities(c);
    if(c.light_controls&&c.light_controls.lux_sensor)_ex.ids.add(c.light_controls.lux_sensor);
    for(const _b of(c.blinds||[]))if(_b&&_b.entity&&_b.control)_ex.ids.add(_b.entity);
    // Cockpit sections are deliberately cross-room (COCKPIT_PLAN.md kap.4): a
    // tile's entity may live in another room, be `source: auto` (no config
    // entity at all), or use `progress:` (a key _extractEntities doesn't
    // recognise). None of that is in `c`, so without this loop the panel
    // silently stops updating the moment its content isn't the active room's
    // own tagged elements (bug: cockpit tiles don't update live).
    for(const _secId in _secResolved)for(const _te of _secResolved[_secId]){
      const _td=rocTileDef(_te);
      if(_td.entity)_ex.ids.add(_td.entity);
      if(_td.progress)_ex.ids.add(_td.progress);
      for(const _ov of(_td.overlays||[]))this._extractEntities(_ov,_ex.ids,_ex.attrs);
    }
    const _reCfg=cAll.room_entity;
    if(typeof _reCfg==='string')_ex.ids.add(_reCfg);
    else if(_reCfg&&typeof _reCfg==='object'){
      if(_reCfg.default)_ex.ids.add(_reCfg.default);
      for(const k in(_reCfg.by_user||{}))_ex.ids.add(_reCfg.by_user[k]);
      for(const k in(_reCfg.by_browser||{}))_ex.ids.add(_reCfg.by_browser[k]);
    }
    const _navEx={ids:new Set(),attrs:new Set()};
    // nav.live (composite thumbnails) also reacts to other rooms' overlays,
    // conditional base images and brightness model
    const _navLive=!!(cAll.nav&&cAll.nav.live)||!!(this._ovThumbs&&this._ovThumbs.some(function(t){return t.mode==='composite';}));
    this._navBmSorted={};
    if(Array.isArray(cAll.rooms))for(let _ri=0;_ri<cAll.rooms.length;_ri++){
      const _rr=cAll.rooms[_ri];if(!_rr)continue;
      if(_navLive&&_rr.brightness_model?.filter_gradient?.length)
        this._navBmSorted[_ri]=_rr.brightness_model.filter_gradient.slice().sort((a,b)=>a.value-b.value);
      if(_ri===this._roomIdx)continue;
      if(_rr.filter_conditions)this._extractEntities(_rr.filter_conditions,_navEx.ids,_navEx.attrs);
      if(_navLive){
        if(_rr.overlays)this._extractEntities(_rr.overlays,_navEx.ids,_navEx.attrs);
        if(_rr.base_image_conditions)this._extractEntities(_rr.base_image_conditions,_navEx.ids,_navEx.attrs);
        if(_rr.brightness_model)this._extractEntities(_rr.brightness_model,_navEx.ids,_navEx.attrs);
      }
    }
    for(const ch of this._navChipEls)if(ch.entity)_navEx.ids.add(ch.entity);
    if(this._hass&&(this._navStEl||this._navSky))rocNsIds(this).forEach(function(id){_navEx.ids.add(id);rocOvStAttrs(id).forEach(function(a){_navEx.attrs.add(id+' '+a);});}); // 8.6.0
    // Overview chips/pills are the overview page's own state — full updates.
    for(const _t of(this._ovTiles||[]))for(const _ch of _t.chips)for(const _id of(_ch.def.entities||[]))_ex.ids.add(_id);
    for(const _p of(this._ovPills||[]))if(_p.def.entity&&!_p.def.template)_ex.ids.add(_p.def.entity);
    if(this._ovActive&&this._hass&&(this._ovSt||this._ovWx)){ // 8.4.0: the status rows and the weather — whole entities, attributes too
      rocOvStatusIds(this,rocOvCfg(cAll,this._roomIdx)).forEach(function(id){_ex.ids.add(id);
        rocOvStAttrs(id).forEach(function(a){_ex.attrs.add(id+' '+a);});});
    }
    for(const _t of(this._ovTiles||[]))if(_t.climate){_ex.ids.add(_t.climate);_ex.attrs.add(_t.climate+' temperature');}
    // 7.9.2: the overview dock's lens panels (overview.dock.lenses) — what their badges read, as on
    // the plan's lens buttons; without these a thermostat or a vacuum changed and the badge did not
    // 8.3.0: the heater guard — the request and the relay (never the phases: they change every few seconds)
    if(this._hass&&(this._ovActive||_fpOn)){const _hg=rocHpHouse(this._hass,cAll);if(_hg.boiler)_ex.ids.add(_hg.boiler);if(_hg.relay)_ex.ids.add(_hg.relay);}
    if(this._ovActive&&this._hass){
      const _ovd=rocOvCfg(cAll,this._roomIdx),_ovl=rocOvLenses(cAll,_ovd&&_ovd.dock),_pd=rocFpCfgAny(cAll,-1);
      if(_ovl.indexOf('heating')>=0){
        const _hh=rocHpHouse(this._hass,cAll);
        [_hh.mode,_hh.boiler,_hh.tariff&&_hh.tariff.entity].concat(_hh.supply.map(function(x){return x.entity;})).forEach(function(id){if(id)_ex.ids.add(id);});
        rocHpRooms(cAll,_pd).forEach(function(r){_ex.ids.add(r.entity);['hvac_action','power_percent','specific_states','preset_mode'].forEach(function(a){_ex.attrs.add(r.entity+' '+a);});});
      }
      if(_pd&&_ovl.indexOf('lights')>=0)rocFpPlanRooms(cAll,_pd).forEach(function(r){r.lights.forEach(function(id){_ex.ids.add(id);});});
      if(_pd&&_ovl.indexOf('cleaning')>=0){
        rocAvSensors(this,_pd).forEach(function(id){_ex.ids.add(id);['in_cleaning','vacuum_error','dock_status','vacuum_room_name','rooms','selected_rooms'].forEach(function(a){_ex.attrs.add(id+' '+a);});});
        rocPlainVacs(_pd).forEach(function(id){_ex.ids.add(id);});
      }
    }
    // Floor plan page (v6.47.0): its rooms' lights (state, brightness, colour), thermostats
    // (state, hvac_action, readings) and sensors drive full updates.
    if(_fpOn&&_fpDef&&Array.isArray(_fpDef.rooms))for(const _fr of _fpDef.rooms){
      if(!_fr||typeof _fr!=='object')continue;
      (Array.isArray(_fr.lights)?_fr.lights:(_fr.lights?[_fr.lights]:[])).forEach(function(x){const id=x&&typeof x==='object'?x.entity:x;if(id){_ex.ids.add(String(id));['brightness','rgb_color','color_temp_kelvin'].forEach(function(at){_ex.attrs.add(id+' '+at);});}});
      if(_fr.climate){_ex.ids.add(String(_fr.climate));['hvac_action','current_temperature','current_humidity','temperature','power_percent'].forEach(function(at){_ex.attrs.add(_fr.climate+' '+at);});}
      if(_fr.temperature)_ex.ids.add(String(_fr.temperature));
      if(_fr.humidity)_ex.ids.add(String(_fr.humidity));
      // v6.48.0: media players (what plays)
      (Array.isArray(_fr.media)?_fr.media:(_fr.media?[_fr.media]:[])).forEach(function(x){const id=x&&typeof x==='object'?x.entity:x;if(id){_ex.ids.add(String(id));['app_name','source','media_title'].forEach(function(at){_ex.attrs.add(id+' '+at);});}});
    }
    // 7.3.0: what the heating lens's badge, the pause banner and the house panel read
    if(_fpOn&&_fpDef&&rocFpLenses(_fpDef).indexOf('heating')>=0&&this._hass){
      const _hh=rocHpHouse(this._hass,cAll);
      [_hh.mode,_hh.boiler,_hh.tariff&&_hh.tariff.entity].concat(_hh.supply.map(function(x){return x.entity;})).forEach(function(id){if(id)_ex.ids.add(id);});
      rocHpRooms(cAll,_fpDef).forEach(function(r){_ex.ids.add(r.entity);_ex.attrs.add(r.entity+' hvac_action');});
    }
    // v6.48.0: markers on the plan, presence, AnyVac vacuums, collected section tiles (attention)
    if(_fpOn&&_fpDef){
      const _L0=_fpDef.layers&&typeof _fpDef.layers==='object'?_fpDef.layers:{};
      // v6.49.0: doors / windows — contact sensors and blinds (state + position)
      if(_L0.openings!==false)(Array.isArray(_fpDef.openings)?_fpDef.openings:[]).forEach(function(o){if(!o||typeof o!=='object')return;if(o.entity)_ex.ids.add(String(o.entity));if(o.cover){_ex.ids.add(String(o.cover));_ex.attrs.add(o.cover+' current_position');}});
      (Array.isArray(_fpDef.items)?_fpDef.items:[]).forEach(function(it){if(it&&it.entity){_ex.ids.add(String(it.entity));if(it.attribute)_ex.attrs.add(it.entity+' '+it.attribute);}});
      const _L=_fpDef.layers&&typeof _fpDef.layers==='object'?_fpDef.layers:{};
      const _so={persons:_L.presence===false?[]:rocSigPersons(_fpDef.presence,this._roomEntityId()),anyvac:_L.vacuum===false?[]:this._sigAnyvac(_fpDef)};
      rocSigEntities(_so,_L.attention===false?[]:this._fpSections(_fpDef,cAll)).forEach(function(id){_ex.ids.add(id);});
      _so.anyvac.forEach(function(id){['in_cleaning','vacuum_room_name','vacuum_position_home_px','path_dry_home_px','path_wet_home_px','live','rooms','view_layers','selected_rooms','vacuum_error','status_state','battery','home_frame'].forEach(function(at){_ex.attrs.add(id+' '+at);});}); // + the robot and its trail (v6.49.0); the cleaning lens's queue, errors, battery; a new home frame (7.4.0)
    }
    if(this._ovSig){
      const _sc=this._ovSig.cfg;
      const _so={persons:_sc.presence===false?[]:this._ovSig.persons,anyvac:_sc.vacuum?this._ovSig.anyvac:[]};
      rocSigEntities(_so,_sc.attention?this._getSections(cAll):[]).forEach(function(id){_ex.ids.add(id);});
      _so.anyvac.forEach(function(id){_ex.attrs.add(id+' in_cleaning');_ex.attrs.add(id+' vacuum_room_name');});
    }
    this._relevantEntities=[..._ex.ids];
    this._navEntities=[..._navEx.ids].filter(id=>!_ex.ids.has(id));
    this._navAttrSources=[..._navEx.attrs].map(s=>{const i=s.indexOf(' ');return{entity:s.slice(0,i),attr:s.slice(i+1)};});
    this._relevantAttrSources=[...this._extractAttrSources(c),...[..._ex.attrs].map(s=>{const i=s.indexOf(' ');return{entity:s.slice(0,i),attr:s.slice(i+1)};})];
    this._prevStates={};
    this._rendered=true;rocIdleSync(this);
    if(this._haEdit)this._syncStudioChip();
    this._preloadImages();
    // Editor → card highlight (panel opened in GUI editor flashes the element)
    const hlSelf=this;
    this._hlHandler=function(e){
      const d=e.detail||{};
      if(d.key!==cfgKey(hlSelf._config))return;
      const pre={zone:'[data-z="',icon:'[data-ico="',label:'[data-lbl="',gauge:'[data-gauge="',badge:'[data-b="',element:'[data-el="',overlay:'[data-ov="',vacuum_widget:'[data-vw="',glow:'[data-glow="'}[d.kind];
      if(!pre)return;
      const el=hlSelf.shadowRoot.querySelector(pre+escSel(d.id)+'"]');
      if(!el)return;
      const po=el.style.outline,poo=el.style.outlineOffset;
      el.style.outline='3px solid var(--primary-color,#03a9f4)';el.style.outlineOffset='2px';
      clearTimeout(el._rocHlT);
      el._rocHlT=setTimeout(function(){el.style.outline=po;el.style.outlineOffset=poo;},1600);
    };
    window.addEventListener('roc-highlight',this._hlHandler);
    this._startCamera();
    this._setupTemplates();
    // 30 s ticker for labels with format: relative — a real interval, so unlike
    // the observers it cannot be "re-observed"; it has to be recreated after a
    // reconnect. _relNeeded records whether this config wants one.
    this._relNeeded=(c.labels||[]).some(function(l){return l.format==='relative';});
    this._wireRelTimer();
    // Geometry-dependency flags, computed once per render so the hot paths
    // (_update / _applyResizeStyles) can skip forced layout reads entirely.
    this._needsCardWidth=rocNeedsPctWidth(c.icons,'size')||rocNeedsPctWidth(c.labels,'font_size')||rocNeedsPctWidth(c.vacuum_widgets,'size');
    this._hasDayNightGauge=(this._blindGaugeCfgs||[]).some(function(g){return g&&g._dayNight;});
    // ----- Cockpit sections: wiring (v6.8.0) --------------------------------
    this._secPanelEls={};this._secBadgeEls={};this._secTileEls={};
    for(const sx of _secList){
      const d=sx.def;
      const pEl=this.shadowRoot.querySelector('[data-section-panel="'+escSel(d.id)+'"]');
      if(!pEl)continue;
      this._secPanelEls[d.id]=pEl;
      this._secBadgeEls[d.id]=pEl.querySelector('[data-section-badge]');
      const closeBtn=pEl.querySelector('.roc-panel-close');
      if(closeBtn)closeBtn.addEventListener('click',e=>{e.stopPropagation();this._closeSection();});
      this._secTileEls[d.id]=[];
      const _tileSelf=this;
      const _secTiles=this._secResolvedTiles&&this._secResolvedTiles[d.id]||sx.tiles;
      pEl.querySelectorAll('.roc-tile').forEach(function(tileEl){
        const idx=parseInt(tileEl.dataset.tileIdx,10);
        const entry=_secTiles[idx];if(!entry)return;
        _tileSelf._secTileEls[d.id][idx]=tileEl;
        const td=rocTileDef(entry);
        // Quick buttons live inside the tile and must swallow every pointer
        // event, not just 'click' — _addZoneListeners below also listens for
        // touchstart/mousedown (to run the hold-progress ring), and those
        // would otherwise bubble up from a quick button and start a hold on
        // the tile itself while the user is only pressing a quick button.
        tileEl.querySelectorAll('[data-quick]').forEach(function(qb){
          ['mousedown','touchstart','touchend'].forEach(function(evt){
            qb.addEventListener(evt,function(e){e.stopPropagation();},{passive:true});
          });
          qb.addEventListener('click',function(e){
            e.stopPropagation();
            const qi=parseInt(qb.dataset.quick,10);
            const q=(td.quick||[])[qi];
            if(q&&q.service&&_tileSelf._hass){const dd=q.service.indexOf('.');_tileSelf._hass.callService(q.service.slice(0,dd),q.service.slice(dd+1),q.data||{},q.target);}
          });
        });
        if(td.tap_action||td.hold_action||td.double_tap_action)_tileSelf._addZoneListeners(tileEl,td.tap_action,td.hold_action,td.double_tap_action,td.hold_delay,td.entity);
      });
    }
    const _secBackdropEl=this.shadowRoot.querySelector('[data-section-backdrop]');
    if(_secBackdropEl){
      const _bdSelf=this;
      _secBackdropEl.addEventListener('click',function(e){
        const openEntry=_secList.find(function(sx){return sx.def.id===_bdSelf._sectionOpen;});
        if(!openEntry||openEntry.def.backdrop===false)return;
        // v6.24.1: a click that lands on another section's launcher (behind
        // the backdrop) switches straight to that section instead of only
        // closing the current one.
        const to=_bdSelf._sectionLauncherAt(e.clientX,e.clientY);
        if(to&&to!==_bdSelf._sectionOpen){_bdSelf._openSection(to);return;}
        _bdSelf._closeSection();
      });
    }
    this._mountSectionCards(_secList,_gen);
    this._updateSectionTiles();
    this._update();
    if(content&&content.classList.contains('roc-settle')){void content.offsetWidth;content.classList.remove('roc-settle');} // 8.0.0: transitions back on, from the settled state
    this._syncRoomState();
    if(_navScrollTodo){_navScrollTodo[0].scrollLeft=_navScrollTodo[1][0];_navScrollTodo[0].scrollTop=_navScrollTodo[1][1];}
    this._layoutStage();
  }

  // Snap lines (E4, v6.42.0): the VISUAL left/centre/right and top/centre/bottom of every other
  // element on the image, plus the image's edges and centre — measured from the DOM, so each
  // type's own anchoring (centred icons and glows, top-left zones…) is handled the same way.
  // All values are % of .content, like top/left.
  _snapCandidates(selfEl){
    const tops=[0,50,100],lefts=[0,50,100];
    const cont=this.shadowRoot&&this.shadowRoot.querySelector('.content');
    if(!cont)return{tops:tops,lefts:lefts};
    const cr=cont.getBoundingClientRect();
    if(!(cr.width>0&&cr.height>0))return{tops:tops,lefts:lefts};
    const seen=new Set();
    [this._zoneEls,this._icoEls,this._lblEls,this._gaugeEls,this._contEls,this._vwEls,this._glowEditEls].forEach(function(m){
      for(const k in(m||{})){
        const el=m[k];
        if(!el||el===selfEl||seen.has(el))continue;seen.add(el);
        const r=el.getBoundingClientRect();if(!(r.width>0||r.height>0))continue;
        const t=(r.top-cr.top)/cr.height*100,h=r.height/cr.height*100,l=(r.left-cr.left)/cr.width*100,w=r.width/cr.width*100;
        tops.push(t,t+h/2,t+h);lefts.push(l,l+w/2,l+w);
      }
    });
    return{tops:tops,lefts:lefts};
  }
  // Where the dragged element's visual box sits relative to its top/left (in %), so its edges
  // and centre — not only its top/left point — can snap.
  _snapBox(el,cr,top,left){
    try{
      const r=el.getBoundingClientRect();
      if(!(cr.width>0&&cr.height>0)||!(r.width>0||r.height>0))return null;
      return{dt:(r.top-cr.top)/cr.height*100-top,dl:(r.left-cr.left)/cr.width*100-left,h:r.height/cr.height*100,w:r.width/cr.width*100};
    }catch(_){return null;}
  }

  _snapPos(t,l,free,cands,box){
    if(free){this._hideGuides();return{t:t,l:l};}
    t=Math.round(t*2)/2;l=Math.round(l*2)/2; // 0.5 % grid
    const TH=0.6;
    const best=function(pos,offs,lines){
      let bd=TH,hit=null;
      for(const o of offs)for(const ln of lines){const d=Math.abs(pos+o-ln);if(d<bd){bd=d;hit={pos:ln-o,line:ln};}}
      return hit;
    };
    const oT=box?[box.dt,box.dt+box.h/2,box.dt+box.h]:[0];
    const oL=box?[box.dl,box.dl+box.w/2,box.dl+box.w]:[0];
    const hT=best(t,oT,cands.tops),hL=best(l,oL,cands.lefts);
    let gh=null,gv=null;
    if(hT){t=Math.round(hT.pos*10)/10;gh=hT.line;}
    if(hL){l=Math.round(hL.pos*10)/10;gv=hL.line;}
    if(this._gdH){if(gh!==null){this._gdH.style.top=gh+'%';this._gdH.style.display='block';}else this._gdH.style.display='none';}
    if(this._gdV){if(gv!==null){this._gdV.style.left=gv+'%';this._gdV.style.display='block';}else this._gdV.style.display='none';}
    return{t:t,l:l};
  }

  _hideGuides(){
    if(this._gdH)this._gdH.style.display='none';
    if(this._gdV)this._gdV.style.display='none';
  }

  // Active-room scoped array access for test-mode editing (drag/resize/draw)
  // An element a room INHERITS (the room has no list of its own) lives in the top-level list:
  // edits go there. Only when neither has one is the room's list created. (Before v6.42.0 the
  // room got a new EMPTY list here, which hid the inherited elements after a drag.)
  _roomArr(nc,key){
    if(this._editGlobal){if(!nc[key])nc[key]=[];return nc[key];}
    const t=Array.isArray(nc.rooms)&&nc.rooms.length?nc.rooms[Math.max(0,Math.min(this._roomIdx,nc.rooms.length-1))]:nc;
    if(Array.isArray(t[key]))return t[key];
    if(t!==nc&&Array.isArray(nc[key]))return nc[key];
    t[key]=[];
    return t[key];
  }
  // The list a NEW element is added to: the room's own; when the room so far inherited the
  // shared list, it gets a copy of it first, so what is on screen stays.
  _roomArrNew(nc,key){
    if(this._editGlobal){if(!nc[key])nc[key]=[];return nc[key];}
    const t=Array.isArray(nc.rooms)&&nc.rooms.length?nc.rooms[Math.max(0,Math.min(this._roomIdx,nc.rooms.length-1))]:nc;
    if(!Array.isArray(t[key]))t[key]=(t!==nc&&Array.isArray(nc[key]))?rocClone(nc[key]):[];
    return t[key];
  }

  // Resolve an entity option: plain string, or per-device mapping
  // {default, by_user: {<HA user name>: entity}, by_browser: {<browser_mod id>: entity}}
  _resolveMapEntity(re){
    if(!re)return null;
    if(typeof re==='string')return re;
    const bid=window.browser_mod?.browserID||window.browser_mod?.browser_id;
    if(re.by_browser&&bid&&re.by_browser[bid])return re.by_browser[bid];
    const un=this._hass&&this._hass.user&&this._hass.user.name;
    if(re.by_user&&un){
      for(const k in re.by_user)
        if(String(k).toLowerCase()===String(un).toLowerCase())return re.by_user[k];
    }
    return re.default||null;
  }

  _roomEntityId(){return this._resolveMapEntity(this._config?this._config.room_entity:null);}

  // Presence entity for the FOLLOW BUTTON — like _roomEntityId but a per-device
  // mapping must match THIS device explicitly (by_browser/by_user). 'default'
  // does NOT count, so unmapped devices (e.g. a laptop not in the browser list)
  // get no button. A plain-string room_entity applies to every device.
  _followBtnEntity(){
    const re=this._config&&this._config.room_entity;
    if(!re)return null;
    if(typeof re==='string')return re;
    const bid=window.browser_mod?.browserID||window.browser_mod?.browser_id;
    if(re.by_browser&&bid&&re.by_browser[bid])return re.by_browser[bid];
    const un=this._hass&&this._hass.user&&this._hass.user.name;
    if(re.by_user&&un){for(const k in re.by_user)if(String(k).toLowerCase()===String(un).toLowerCase())return re.by_user[k];}
    return null;
  }

  // Mirror the active room into a writable helper entity (input_text /
  // input_select) so automations and other cards can react to it
  // Move the "active room" marker in a carried-over nav strip (thumbnails:
  // data-act + border; dots/tabs: their own active colours) — the same
  // values _render() writes into fresh markup.
  _navSetActive(idx){
    const nav=this.shadowRoot&&this.shadowRoot.querySelector('.roc-nav');if(!nav)return;
    nav.querySelectorAll('[data-nav-room]').forEach(function(b){
      const act=parseInt(b.getAttribute('data-nav-room'),10)===idx;
      if(b.classList.contains('roc-thumb')){
        if(act)b.setAttribute('data-act','');else b.removeAttribute('data-act');
        b.style.borderColor=act?'var(--primary-color,#03a9f4)':'transparent';
      }else if(b.style.borderRadius==='50%'){
        b.style.background=act?'var(--primary-color,#03a9f4)':'var(--divider-color,#666)';
      }else{
        b.style.borderColor=act?'var(--primary-color,#03a9f4)':'var(--divider-color,#444)';
        b.style.background=act?'rgba(3,169,244,0.15)':'none';
      }
      if(act)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
    });
  }

  _syncRoomState(){
    const cAll=this._config;
    if(!this._hass||!Array.isArray(cAll.rooms)||!cAll.rooms.length)return;
    const rse=this._resolveMapEntity(cAll.room_state_entity);
    if(!rse)return;
    const r=cAll.rooms[Math.max(0,Math.min(this._roomIdx,cAll.rooms.length-1))];
    const val=r.name||r.id||'';
    const cur=this._hass.states[rse]?.state;
    const dom=rse.split('.')[0];
    if(dom==='input_text'){
      if(cur!==val)this._hass.callService('input_text','set_value',{entity_id:rse,value:val});
    }else if(dom==='input_select'||dom==='select'){
      const opts=this._hass.states[rse]?.attributes?.options||[];
      const opt=opts.find(function(o){
        const ol=String(o).toLowerCase();
        return ol===String(r.id||'').toLowerCase()||ol===String(r.name||'').toLowerCase();
      });
      if(opt&&opt!==cur)this._hass.callService(dom,'select_option',{entity_id:rse,option:opt});
    }
  }

  // ---- URL deep-linking (opt-in via url_sync) --------------------------------
  // url_sync: true → hash key 'room'; url_sync: 'mykey' → custom key. Produces
  // bookmarkable URLs like …/lovelace/home#room=bedroom, reacts to back/forward
  // and external hash edits, and rewrites the hash on every room switch. Off by
  // default; the room value matches a room id / name / area_match (via roomMatch).
  _urlSyncKey(){
    const u=this._config&&this._config.url_sync;
    if(!u)return null;
    return(typeof u==='string'&&u.trim())?u.trim():'room';
  }
  _roomIdxFromHash(){
    const key=this._urlSyncKey();
    if(!key||typeof location==='undefined'||!this._config||!Array.isArray(this._config.rooms))return -1;
    const h=String(location.hash||'').replace(/^#/,'');
    if(!h)return -1;
    let val=null;
    h.split('&').forEach(function(p){
      const eq=p.indexOf('=');
      if(eq>0&&rocDec(p.slice(0,eq))===key)val=rocDec(p.slice(eq+1));
    });
    return val===null?-1:roomMatch(this._config,val);
  }
  _writeRoomHash(idx){
    const key=this._urlSyncKey();
    if(!key||typeof location==='undefined'||!this._config||!Array.isArray(this._config.rooms))return;
    const r=this._config.rooms[Math.max(0,Math.min(idx,this._config.rooms.length-1))];
    const val=encodeURIComponent(String(r.id||r.name||idx));
    // Keep any unrelated hash params, replace just our key
    const parts=String(location.hash||'').replace(/^#/,'').split('&').filter(Boolean)
      .filter(function(p){const eq=p.indexOf('=');return!(eq>0&&rocDec(p.slice(0,eq))===key);});
    parts.push(encodeURIComponent(key)+'='+val);
    const newHash='#'+parts.join('&');
    if((location.hash||'')===newHash)return; // already current
    try{history.replaceState(history.state,'',location.pathname+location.search+newHash);}
    catch(_){this._hashMuted=true;location.hash=newHash;this._hashMuted=false;}
  }

  // Jump to the room reported by the presence sensor (used by the nav button
  // and the follow-room action); clears the manual-navigation hold
  _followNow(){
    const reId=this._roomEntityId();
    if(!reId||!this._hass)return;
    const ri=roomMatch(this._config,this._hass.states[reId]?.state);
    if(ri<0)return;
    this._manualHoldUntil=0;
    if(ri!==this._roomIdx)this._switchRoom(ri,ri>this._roomIdx?1:-1,false);
  }

  // Remember the room currently shown, so the editor can open on it (see ROC_ROOM_MEM).
  _rememberRoom(){
    try{
      const cAll=this._config;
      if(!cAll||!Array.isArray(cAll.rooms)||!cAll.rooms.length)return;
      const r=cAll.rooms[Math.max(0,Math.min(this._roomIdx,cAll.rooms.length-1))];
      if(r)ROC_ROOM_MEM.set(cfgKey(cAll),String(r.id||r.name||this._roomIdx));
    }catch(_){}
  }

  _switchRoom(idx,dir,manual,noGhost){
    const cAll=this._config;
    if(!Array.isArray(cAll.rooms)||idx<0||idx>=cAll.rooms.length||idx===this._roomIdx)return;
    if(manual)this._manualHoldUntil=Date.now()+rocFollowMs(cAll,'hold',this._profile);
    if(rocStep(cAll,this._roomIdx,1,this._profile)!==idx&&rocStep(cAll,this._roomIdx,-1,this._profile)!==idx)dir=0; // non-adjacent → crossfade (last ↔ first wraps around and still slides — 7.0.0-beta.4)
    if(rocReducedMotion())dir=0; // reduced motion: crossfade, no slide
    // Ghost of the old room for the transition (embedded cards render blank in
    // the clone for ~0.3 s — acceptable)
    this._ovAnimFinish();
    // Overview page ↔ room (O14): decided on what is on screen NOW; a swipe
    // (noGhost) keeps its own drag preview.
    const _ovPlan=(!noGhost&&(rocOvAny(cAll)||rocFpAny(cAll)))?this._ovPlanSwitch(idx,manual):null;
    const oldContent=this.shadowRoot?this.shadowRoot.querySelector('.wrap .content'):null;
    let ghost=null;
    if(oldContent&&!noGhost&&!_ovPlan){ // swipe-commit passes noGhost — the drag preview already covers the transition (and a translated clone leaks a sliver under lock_aspect)
      ghost=rocGhostClone(oldContent);
      ghost.style.position='absolute';if(!oldContent.dataset.rocStage)ghost.style.inset='0';ghost.style.zIndex='600';
      ghost.style.pointerEvents='none';
      ghost.style.transition='transform .3s ease,opacity .3s ease';
    }
    if(this._sectionOpen)this._closeSection(); // COCKPIT_PLAN.md kap.7: panel closes on room switch
    if(this._heat)rocHcClose(this); // …and so does the heating controller (7.2.0)
    if(this._hp)rocHpClose(this); // …and the house panel (7.3.0)
    if(this._lc)rocLcClose(this);if(this._xp)rocXpClose(this);
    if(this._hs)rocHsClose(this);if(this._ad)rocAdClose(this);
    this._roomIdx=idx;
    this._rememberRoom(); // record the room the user switched to (for the editor)
    // Editor preview instance (see _mountPreview): tell the editor GUI so its
    // Room select / per-room panels follow clicks made inside the live preview's
    // own nav strip, instead of silently staying on the previously selected room.
    if(cAll._roc_preview)window.dispatchEvent(new CustomEvent('roc-room-switch',{detail:{cfgKey:cfgKey(cAll),idx:idx}}));
    if(typeof this._rocRoomSink==='function')try{this._rocRoomSink(idx);}catch(_){} // studio canvas: outline + inspector follow the room
    this._rendered=false;
    this._navKeep=true;
    const _gateOpen=ghost?rocGateCards(600):null; // embedded cards of the new room mount once the slide has started
    try{this._render();}finally{this._navKeep=false;}
    if(_ovPlan)this._ovRun(_ovPlan);
    const wrap=this.shadowRoot.querySelector('.wrap');
    const ncontent=this.shadowRoot.querySelector('.content');
    if(ghost&&wrap&&ncontent){
      wrap.appendChild(ghost);
      // v6.43.0: the old room used to stay frozen on screen for ~1/3 s after a wheel / nav switch
      // and the slide was then cut short (a black strip at the edge). Three causes, three fixes:
      //  · the ghost was a deep clone, so every embedded HA card in it was constructed again
      //    just to slide out → rocGhostClone copies plain boxes instead;
      //  · the slide ran on the main thread, so it froze while the new room mounted its embedded
      //    cards → both layers are promoted (will-change) and the compositor runs it;
      //  · the ghost was removed 380 ms after the SWITCH, not after the slide, so a slide that
      //    started late was cut off → it is removed when its own transition ends (fallback
      //    timer from the moment the slide starts; in a hidden tab rAF never fires, so a last
      //    timer still cleans up).
      let cleaned=false;
      const cleanup=function(){
        if(cleaned)return;cleaned=true;
        ghost.remove();
        if(ncontent){ncontent.style.transition='';ncontent.style.willChange='';}
      };
      ghost.style.willChange=dir?'transform':'opacity';
      ghost.addEventListener('transitionend',function(ev){if(ev.target===ghost)cleanup();});
      if(dir){
        ncontent.style.transition='none';
        ncontent.style.willChange='transform';
        ncontent.style.transform='translateX('+(dir*100)+'%)';
        requestAnimationFrame(function(){
          ncontent.style.transition='transform .3s ease';
          ncontent.style.transform='';
          ghost.style.transform='translateX('+(-dir*100)+'%)';
          setTimeout(cleanup,420);
          setTimeout(_gateOpen,0); // after this frame is committed: the compositor carries the slide
        });
      }else{
        requestAnimationFrame(function(){ghost.style.opacity='0';setTimeout(cleanup,420);setTimeout(_gateOpen,0);});
      }
      setTimeout(cleanup,1500);
    }else if(_gateOpen)_gateOpen();
    // Manual switches sync back to a writable room_entity (input_select/select)
    const _reW=this._roomEntityId();
    if(manual&&_reW&&this._hass){
      const dom=_reW.split('.')[0];
      if(dom==='input_select'||dom==='select'){
        const r=cAll.rooms[idx];
        const opts=this._hass.states[_reW]?.attributes?.options||[];
        const opt=opts.find(function(o){
          const ol=String(o).toLowerCase();
          return ol===String(r.id||'').toLowerCase()||ol===String(r.name||'').toLowerCase()||rocAsArr(r.area_match).some(function(a){return String(a).toLowerCase()===ol;});
        });
        if(opt)this._hass.callService(dom,'select_option',{entity_id:_reW,option:opt});
      }
    }
    this._writeRoomHash(idx); // keep the URL hash in sync (opt-in via url_sync)
    this._syncRoomState();
  }

  _startCamera(){
    if(this._camTimer){clearInterval(this._camTimer);this._camTimer=null;}
    if(this._config&&this._config._roc_ghost)return; // swipe ghosts live <0.5 s — no camera churn
    // base_camera / camera_refresh are room-scoped keys → use the merged room view
    const c=this._roomCfg||this._config;if(!c||!c.base_camera)return;
    const iv=Math.max(2,c.camera_refresh??10)*1000;
    const self=this,gen=this._renderGen,base=this._baseEl;
    const tick=function(){
      // not while the tab is hidden (a wall tablet with its screen off) — 7.0.0-beta.4
      if(!self._hass||!self._visible||!self._baseEl||(typeof document!=='undefined'&&document.hidden))return;
      const st=self._hass.states[c.base_camera];
      const ep=st&&st.attributes&&st.attributes.entity_picture;
      if(!ep)return;
      const url=ep+(ep.includes('?')?'&':'?')+'_roc='+Date.now();
      const img=new Image();
      // a frame that lands after a room switch belongs to the old room's camera
      img.onload=function(){if(self._renderGen===gen&&self._baseEl===base)base.style.backgroundImage='url("'+url.replace(/"/g,'%22')+'")';};
      img.src=url;
    };
    tick();
    // a nav mini shows one frame; only the card on screen keeps refreshing (each mini had its own timer)
    if(!(this._config&&this._config._roc_mini))this._camTimer=setInterval(tick,iv);
  }

  _teardownTemplates(){
    (this._tmplUnsubs||[]).forEach(function(u){
      try{
        if(u&&typeof u.then==='function')u.then(function(f){try{if(typeof f==='function')f();else if(f&&f.unsubscribe)f.unsubscribe();}catch(_){}}).catch(function(){});
        else if(typeof u==='function')u();
      }catch(_){}
    });
    this._tmplUnsubs=[];this._tmplVals={};this._tmplVis={};
  }

  _setupTemplates(){
    // MERGED room view, not this._config: labels/badges/zones/icons/overlays/
    // elements/gauges are all ROOM_KEYS, so roomMerge() REPLACES the top-level
    // arrays with rooms[i]'s. Reading this._config here meant that in any
    // rooms: config the per-room templates were never subscribed at all (the
    // element ids didn't match, so every lookup silently `continue`d) — no
    // warning, the label just never updated. Fixed v5.9.14; _startCamera()
    // already did this correctly.
    const c=this._roomCfg||this._config,self=this;
    // nav.live:full minis subscribe to templates only when nav.mini.templates
    // opts in (§5 NAV_LIVE_FULL_PLAN.md — a real per-instance WS subscription
    // cost, off by default for up to 8 persistent instances).
    if(!this._hass||!this._hass.connection||c._roc_ghost||(c._roc_mini&&!c._roc_mini_templates))return;
    const sub=function(tpl,cb){
      try{
        // .catch is REQUIRED: HA rejects the subscription for an invalid Jinja
        // template, and an uncaught rejection surfaces in the console with no
        // card context at all. Resolving to null keeps the unsub loop safe —
        // _teardownTemplates already type-checks before calling.
        const p=self._hass.connection.subscribeMessage(function(msg){cb(msg?msg.result:undefined);},{type:'render_template',template:tpl})
          .catch(function(e){console.warn('[room-overlay-card] template failed:',tpl,e);return null;});
        self._tmplUnsubs.push(p);
      }catch(e){console.warn('[room-overlay-card] template subscribe failed:',e);}
    };
    // Overview header pills with a `template:` (v6.30.0)
    for(const p of(this._ovPills||[])){
      if(!p.def.template||!p.valEl)continue;
      const el=p.valEl;
      sub(p.def.template,function(r){const v=r!==undefined&&r!==null?String(r):'';if(el.textContent!==v)el.textContent=v;});
    }
    // 8.4.0: the overview's status rows — name / text as templates
    for(const v of(this._ovSt||[]))for(const k of ['name','text'])if(rocTmpl(v.r[k])){const f=k==='name'?'tn':'tt';sub(v.r[k],function(r){v[f]=r!==undefined&&r!==null?String(r).trim():'';rocOvStatusPaint(self);});}
    for(const v of(this._navStV||[]))for(const k of ['name','text'])if(rocTmpl(v.r[k])){const f=k==='name'?'tn':'tt';sub(v.r[k],function(r){v[f]=r!==undefined&&r!==null?String(r).trim():'';rocNsPaint(self);});}
    // …and its weather's coming days
    if(this._ovWx&&(this._ovWx.cfg.days||this._profile==='portrait')){
      const w=this._ovWx;
      try{
        const p=this._hass.connection.subscribeMessage(function(m){
          w.fc=(m&&Array.isArray(m.forecast)?m.forecast:[]).map(function(d){return{t:Date.parse(d.datetime),hi:rocHcNum(d.temperature),lo:rocHcNum(d.templow)};}).filter(function(d){return isFinite(d.t);});
          self._ovFc={id:w.cfg.entity,l:w.fc};if(self._ovWx===w)rocOvWxPaint(self);
        },{type:'weather/subscribe_forecast',entity_id:w.cfg.entity,forecast_type:'daily'}).catch(function(){return null;}); // an integration without a daily forecast
        this._tmplUnsubs.push(p);
      }catch(_){}
    }
    // Label text templates
    for(const lbl of(c.labels||[])){
      if(!lbl.template)continue;
      const el=this._lblEls[lbl.id];if(!el)continue;
      const lblId=lbl.id,grad=this._sortedLblGrads[lblId];
      sub(lbl.template,function(r){
        const v=r!==undefined&&r!==null?String(r):'';
        self._tmplVals[lblId]=v;
        if(el.textContent!==v)el.textContent=v;
        if(grad){const nv=parseFloat(v);if(!isNaN(nv))el.style.color=lerpColorGradient(grad,nv,true);}
      });
    }
    // Badge label templates
    for(const b of(c.badges||[])){
      if(!b.label_template)continue;
      const lel=this._blabelEls[b.id];if(!lel)continue;
      sub(b.label_template,function(r){
        const v=r!==undefined&&r!==null?String(r):'';
        lel._rocTpl=true;
        if(lel.textContent!==v)lel.textContent=v;
      });
    }
    // visible_template — zones, icons, badges, overlays, elements, gauges (incl. blinds)
    const vis=function(key,tpl,el,showDisp,it){
      if(!tpl||!el)return;
      sub(tpl,function(r){
        const ok=tmplTruthy(r);
        self._tmplVis[key]=ok;
        self._setVis(el,ok,showDisp,it&&it.fade,it&&it.slide);
      });
    };
    for(const z of(c.zones||[]))vis('z:'+z.id,z.visible_template,this._zoneEls[z.id],'',z);
    for(const ico of(c.icons||[]))vis('i:'+ico.id,ico.visible_template,this._icoEls[ico.id],'flex',ico);
    for(const b of(c.badges||[]))vis('b:'+b.id,b.visible_template,this._bcontEls[b.id],'flex',b);
    for(const ov of(c.overlays||[]))vis('o:'+ov.id,ov.visible_template,this._ovEls[ov.id],'',null);
    for(const gw of(c.glows||[]))vis('gw:'+gw.id,gw.visible_template,this._glowEls[gw.id],'',gw);
    for(const e of(c.elements||[]))vis('e:'+e.id,e.visible_template,this._contEls[e.id],'block',e);
    for(const g of[...(c.gauges||[]),...(this._blindGaugeCfgs||[])])vis('g:'+g.id,g.visible_template,this._gaugeEls[g.id],'',g);
    // 7.0.1: labels and vacuum widgets too (the reference lists the key on every element)
    for(const lbl of(c.labels||[]))vis('l:'+lbl.id,lbl.visible_template,this._lblEls[lbl.id],'',lbl);
    for(const vw of(c.vacuum_widgets||[]))vis('v:'+vw.id,vw.visible_template,(this._vwEls||{})[vw.id],'flex',vw);
    // Cockpit sections: `visible_template` (whole section) + templated tile
    // `state`/`value` (COCKPIT_PLAN.md kap.3.1/3.2). Top-level `this._config`,
    // not the room-merged `c` — `sections:` isn't a ROOM_KEYS field. Skipped
    // for nav.live minis (no panel DOM was built for them — see _render()).
    if(!c._roc_mini)for(const sx of this._getSections(this._config)){
      const d=sx.def,secId=d.id;
      if(d.visible_template)sub(d.visible_template,function(r){
        const ok=tmplTruthy(r);
        self._secVisMap[secId]=ok;
        if(!ok&&self._sectionOpen===secId)self._closeSection();
      });
      ((self._secResolvedTiles&&self._secResolvedTiles[secId])||sx.tiles).forEach(function(entry,idx){
        const td=rocTileDef(entry);
        if(typeof td.state==='string'&&td.state.indexOf('{{')>=0)sub(td.state,function(r){
          const v=r!==undefined&&r!==null?String(r):'';
          const tileEl=self._secTileEls&&self._secTileEls[secId]&&self._secTileEls[secId][idx];
          const stateEl=tileEl&&tileEl.querySelector('[data-tile-state]');
          if(stateEl&&stateEl.textContent!==v)stateEl.textContent=v;
        });
        if(typeof td.value==='string'&&td.value.indexOf('{{')>=0)sub(td.value,function(r){
          const v=r!==undefined&&r!==null?String(r):'';
          const tileEl=self._secTileEls&&self._secTileEls[secId]&&self._secTileEls[secId][idx];
          const valEl=tileEl&&tileEl.querySelector('[data-tile-value]');
          if(valEl&&valEl.textContent!==v)valEl.textContent=v;
        });
      });
    }
  }

  _setGrpVis(el,show){
    if(!el)return;
    // Respect item-level fade state (rocFv) when the group comes back
    const v=(!show||el.dataset.rocFv==='0')?'hidden':'';
    if(el.style.visibility!==v){
      el.style.visibility=v;
      el.style.opacity=v?'0':'';
    }
  }

  // Item visibility with optional fade/slide animation.
  // fd: true|seconds, sl: up|down|left|right (slide implies fade)
  _setVis(el,show,disp,fd,sl){
    if(!el)return;
    if(!fd&&!sl){setSt(el,'display',show?disp:'none');return;}
    setSt(el,'display',disp); // keep in layout — animate via opacity/visibility
    if(typeof fd==='number'&&fd>0)el.style.transitionDuration=fd+'s';
    const key=show?'1':'0';
    if(el.dataset.rocFv!==key){
      el.dataset.rocFv=key;
      el.style.visibility=show?'':'hidden';
      el.style.opacity=show?'':'0';
      if(sl){
        const ax=(sl==='up'||sl==='down')?'Y':'X';
        const sign=(sl==='down'||sl==='right')?'-':'';
        el.style.transform=show?'':'translate'+ax+'('+sign+'10px)';
      }
    }
  }

  // 3D parallax tilt of the whole scene. Pointer-driven on desktop; device
  // orientation on platforms that expose it without a permission prompt
  // (iOS requires a user-gesture prompt, deliberately not triggered here).
  _attachParallax(wrap,content){
    const self=this;
    const pc=typeof this._roomCfg.parallax==='object'&&this._roomCfg.parallax?this._roomCfg.parallax:{};
    const strength=pc.strength??6,scale=pc.scale??1.04;
    const src=pc.source||'auto';
    wrap.style.perspective='900px';
    let raf=0,tx=0,ty=0;
    const apply=function(){
      raf=0;
      if(self._zoomScale>1||self._roomDragActive)return; // those gestures own the transform
      content.style.transition='transform .12s ease-out';
      content.style.transform=(tx===0&&ty===0)?'':'scale('+scale+') rotateX('+ty.toFixed(2)+'deg) rotateY('+tx.toFixed(2)+'deg)';
    };
    const queue=function(){if(!raf)raf=requestAnimationFrame(apply);}; // visual-only (parallax); pointer events don't occur in hidden tabs
    if(src!=='orientation'){
      wrap.addEventListener('pointermove',function(e){
        if(e.pointerType==='touch')return;
        const r=wrap.getBoundingClientRect();
        tx=((e.clientX-r.left)/r.width-0.5)*2*strength;
        ty=-((e.clientY-r.top)/r.height-0.5)*2*strength;
        queue();
      });
      wrap.addEventListener('pointerleave',function(){tx=0;ty=0;queue();});
    }
    if((src==='orientation'||src==='auto')&&typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission!=='function'){
      const oh=function(ev){
        if(ev.gamma===null||ev.beta===null)return;
        tx=Math.max(-strength,Math.min(strength,ev.gamma/4));
        ty=Math.max(-strength,Math.min(strength,-(ev.beta-45)/4));
        queue();
      };
      window.addEventListener('deviceorientation',oh);
      this._orientHandler=oh;
    }
  }

  // Live room drag: content follows the finger, the neighbour's base image is
  // revealed alongside; release past 25 % width (or fling) commits the switch.
  // nav.wheel: true|'horizontal' → horizontal wheel/touchpad (deltaX) ·
  // 'vertical' → deltaY · 'both' → either. Ctrl+wheel stays zoom.
  // One gesture = one room: a touchpad swipe keeps sending (momentum) events
  // for a second or two; after a switch the rest of that gesture is swallowed
  // until the stream pauses for 150 ms (3 s at most).
  _onWheel(e){
    const cAll=this._config;
    if(!cAll||cAll.test_mode||!Array.isArray(cAll.rooms)||cAll.rooms.length<2)return;
    const mode=(cAll.nav||{}).wheel;
    if(!mode||e.ctrlKey||this._zoomScale>1)return; // leave zoom alone
    const path=e.composedPath?e.composedPath():[];
    const has=function(cls){return path.some(function(n){return n&&n.classList&&n.classList.contains(cls);});};
    // Only the room picture (and the gaps of the layout grid) switch rooms; the
    // nav strip, light pills, cover dock… keep their own wheel. While an
    // overview transition runs the picture may be hidden — catch everything.
    const ax=Math.abs(e.deltaX),ay=Math.abs(e.deltaY);
    if(!this._ovAnim&&!has('wrap')&&path.some(function(n){return n&&n.classList&&n.classList.contains('roc-reg')&&n.dataset.reg!=='image';})){
      // …but a sideways swipe that nothing there can scroll any further must
      // not reach the page either (browser Back swipe).
      if(ax>ay&&!path.some(function(n){
        if(!n||n.nodeType!==1||n.scrollWidth<=n.clientWidth+1)return false;
        const ox=getComputedStyle(n).overflowX;if(ox!=='auto'&&ox!=='scroll')return false;
        return e.deltaX<0?n.scrollLeft>0:n.scrollLeft+n.clientWidth<n.scrollWidth-1;
      }))e.preventDefault();
      return;
    }
    // Overview page: a vertical wheel over the room grid / a side column scrolls it
    if(this._ovActive&&!this._ovAnim&&ay>=ax&&(has('roc-ov-grid')||has('roc-ov-side')))return;
    const useX=mode===true||mode==='horizontal'||mode==='both';
    const useY=mode==='vertical'||mode==='both';
    let d=0;
    if(useX&&ax>ay)d=e.deltaX;
    else if(useY&&ay>=ax)d=e.deltaY;
    if(!d)return;
    // Every event of a horizontal gesture is cancelled — also its tiny first
    // ones: Chrome makes the rest of a gesture non-cancelable when its first
    // event was not, and then the touchpad swipe becomes a browser Back.
    e.preventDefault();
    // A pause is measured from the end of the previous handling to this
    // event's input time: a room switch can block the main thread for a few
    // hundred ms, and the events queued meanwhile must not look like a pause.
    const now=e.timeStamp||performance.now(),gap=now-(this._wheelLast||-1e9);
    const self=this,done=function(){self._wheelLast=Math.max(now,performance.now());};
    if(this._wheelLock){
      if(gap<150&&now-this._wheelLock<3000){
        // A new swipe inside the momentum of the last one (touchpad): the deltas only fall while a
        // swipe runs out, so a clear rise after its peak is a finger again — two events in a row,
        // one alone is noise. A wheel that repeats the same step never rises.
        const m=Math.abs(d),dir=d>0?1:-1;
        if(now-this._wheelLock<200){this._wheelMin=m;this._wheelDir=dir;this._wheelUp=0;done();return;}
        const turn=dir!==this._wheelDir&&m>=12;
        if(!turn&&m<this._wheelMin)this._wheelMin=m;
        if(turn||(dir===this._wheelDir&&m>this._wheelMin*1.6+10))this._wheelUp=(this._wheelUp||0)+1;else this._wheelUp=0;
        if(this._wheelUp<2){done();return;}
      }
      this._wheelLock=0;this._wheelUp=0;
    }
    if(Math.abs(d)<6){done();return;}
    this._wheelLock=now;
    const _wd=d>0?1:-1;this._switchRoom(rocStep(cAll,this._roomIdx,_wd,this._profile),_wd,true);
    done();
  }
  // Bound to the card element (8.0.5): a room switch replaces .wrap, and a swipe that started on the
  // old one was lost — the second of two quick swipes did nothing.
  _attachRoomDrag(){
    const self=this;let wrap=null;
    let pid=null,sx=0,sy=0,active=false,engaged=false,dx=0,prev=null,dir2=0,w=0,moved=false,lastX=0,lastT=0,vx=0;
    const content=function(){return self.shadowRoot?self.shadowRoot.querySelector('.wrap .content'):null;};
    this.addEventListener('pointerdown',function(e){
      if(self._zoomScale>1||engaged)return;
      const cfg=self._config;
      if(!cfg||!Array.isArray(cfg.rooms)||cfg.rooms.length<2||cfg.test_mode)return;
      const path=e.composedPath?e.composedPath():[];
      if(!path.some(function(n){return n&&n.classList&&n.classList.contains('wrap');}))return; // the room picture only
      // Slider zones, embedded HA cards (sliders, covers…) and an open cockpit
      // section sheet (a tile card's own percentage slider must never engage
      // the room-swipe running underneath it — v6.10.1) own their gestures.
      if(path.some(function(n){return(n.dataset&&n.dataset.rocSlider)||(n.classList&&(n.classList.contains('elcont')||n.classList.contains('roc-panel')||n.classList.contains('roc-ov-hd')||n.classList.contains('roc-ov-side')
        // 7.4.1: the heating / light controllers, the lens panels (their sliders) and the plan's dock (it scrolls sideways)
        ||n.classList.contains('roc-hc')||n.classList.contains('roc-lc')||n.classList.contains('roc-hp')||n.classList.contains('roc-xp')||n.classList.contains('roc-fp-dk')));}))return;
      if(self._dragSettle)self._dragSettle(); // the last swipe is still settling: finish it now, this one goes on from there
      wrap=self._elWrap();if(!wrap)return;
      pid=e.pointerId;sx=e.clientX;sy=e.clientY;active=true;engaged=false;dx=0;
      lastX=e.clientX;lastT=Date.now();vx=0;
      w=wrap.getBoundingClientRect().width||1;
    });
    this.addEventListener('pointermove',function(e){
      if(!active||e.pointerId!==pid)return;
      // a mouse with no button down has no drag in progress, whatever we missed (7.4.1)
      if(e.pointerType==='mouse'&&e.buttons===0&&!engaged){active=false;return;}
      dx=e.clientX-sx;
      const now=Date.now();
      if(now>lastT){vx=(e.clientX-lastX)/(now-lastT);lastX=e.clientX;lastT=now;}
      if(!engaged){
        const dy=e.clientY-sy;
        if(Math.abs(dx)<12||Math.abs(dx)<1.5*Math.abs(dy))return; // horizontal intent only
        const ni=rocStep(self._config,self._roomIdx,dx<0?1:-1,self._profile);
        if(ni===self._roomIdx){active=false;return;} // no other page in this profile
        engaged=true;moved=true;self._roomDragActive=true;
        try{self.setPointerCapture(pid);}catch(_){}
        dir2=dx<0?1:-1;
        prev=document.createElement('div');
        prev.style.cssText='position:absolute;inset:0;z-index:590;pointer-events:none;overflow:hidden;background:#000;';
        wrap.appendChild(prev);
        self._renderNeighbourPreview(prev,ni); // full-room render (img+filters+overlays+states)
        const ct=content();if(ct)ct.style.transition='none';
      }
      e.preventDefault();
      const ndir=dx<0?1:-1;
      if(ndir!==dir2&&prev){ // direction flipped mid-drag → swap neighbour preview
        dir2=ndir;
        self._renderNeighbourPreview(prev,rocStep(self._config,self._roomIdx,dir2,self._profile));
      }
      const ct=content();
      if(ct)ct.style.transform='translateX('+dx+'px)';
      if(prev)prev.style.transform='translateX('+(dir2>0?w+dx:-w+dx)+'px)';
    });
    this.addEventListener('pointerup',function(e){
      if(!active||e.pointerId!==pid)return;
      active=false;
      if(!engaged)return;
      engaged=false;self._roomDragActive=false;self._lastRoomDragEnd=Date.now();
      const ct=content();
      const fling=Math.abs(vx)>0.5&&(vx<0)===(dir2>0);
      const commit=Math.abs(dx)>w*0.25||fling;
      const pv=prev;prev=null;
      if(commit){
        const ni=rocStep(self._config,self._roomIdx,dir2,self._profile);
        const target=dir2>0?-w:w;
        if(ct){ct.style.transition='transform .18s ease-out';ct.style.transform='translateX('+target+'px)';}
        if(pv){pv.style.transition='transform .18s ease-out';pv.style.transform='translateX(0)';}
        let tm=0;
        self._dragSettle=function(){
          clearTimeout(tm);self._dragSettle=null;
          self._switchRoom(ni,0,true,true); // no crossfade ghost — the preview already showed the room
          if(pv)pv.remove();
        };
        tm=setTimeout(self._dragSettle,180);
      }else{
        if(ct){ct.style.transition='transform .2s ease';ct.style.transform='';}
        if(pv){pv.style.transition='transform .2s ease';pv.style.transform='translateX('+(dir2>0?w:-w)+'px)';setTimeout(function(){pv.remove();},230);}
        setTimeout(function(){const c2=content();if(c2)c2.style.transition='';},230);
      }
    });
    this.addEventListener('pointercancel',function(e){
      if(e.pointerId!==pid)return;
      if(prev){prev.remove();prev=null;}
      const ct=content();if(ct){ct.style.transition='';ct.style.transform='';}
      active=false;engaged=false;moved=false;self._roomDragActive=false;self._lastRoomDragEnd=Date.now();
    });
    // Swallow the click that follows a drag (capture phase beats zone handlers)
    this.addEventListener('click',function(e){if(moved){moved=false;e.stopImmediatePropagation();e.preventDefault();}},true);
  }

  // Full-room neighbour preview for the finger-drag: a real, non-interactive
  // card instance rendering the target room — image + filters + overlays + live
  // states (not just the base image). Falls back to the plain base image if the
  // instance can't be created. Reuses the same pattern as the editor live preview.
  _renderNeighbourPreview(prevEl,idx){
    const cAll=this._config;
    const r=(cAll.rooms&&cAll.rooms[idx])||null;
    if(prevEl._ghost){try{prevEl._ghost.remove();}catch(_){}prevEl._ghost=null;}
    prevEl.style.backgroundImage='';
    try{
      const gc=document.createElement('room-overlay-card');
      // 8.0.5: only what the picture needs — the neighbour's own room without its embedded cards. It
      // lives for the length of a swipe, and it used to build every card of that room (an animated
      // weather card, say) and every section's card a second time, in the middle of the finger's move.
      // The weather window (8.1.0) stays: it is part of the picture, and its textures are painted already.
      const wx=function(l){return Array.isArray(l)?l.filter(rocIsWx):undefined;};
      const gcfg=rocClone(Object.assign({},cAll,{nav:Object.assign({},cAll.nav||{},{style:'none',cards:[]}), // the real card owns the nav strip
        heating:undefined,cards_above:undefined,cards_below:undefined,light_controls:undefined,elements:wx(cAll.elements),
        sections:Array.isArray(cAll.sections)?cAll.sections.map(function(d){return d?Object.assign({},d,{card:undefined,content:undefined}):d;}):cAll.sections,
        rooms:cAll.rooms.map(function(x,i){return !x||i!==idx?{id:x&&x.id,name:x&&x.name}:Object.assign({},x,{elements:wx(x.elements),cards_above:[],cards_below:[],light_controls:null});})}));
      gcfg.follow_mode='manual';                              // no presence jumps in the ghost
      gcfg._roc_preview=true;                                 // suppress Save button etc.
      gcfg._roc_ghost=true;                                   // skip template subscriptions & camera timers (<0.5 s lifetime)
      gcfg.test_mode=false;
      delete gcfg.url_sync;                                   // the ghost must never touch the URL hash
      gc.style.cssText='display:block;position:absolute;top:0;left:0;width:100%;height:100%;';
      gc.setConfig(gcfg);
      gc._roomIdx=Math.max(0,Math.min(idx,(cAll.rooms||[]).length-1));
      if(this._hass)gc.hass=this._hass;
      prevEl.appendChild(gc);
      prevEl._ghost=gc;
    }catch(e){
      prevEl.style.backgroundSize='cover';
      prevEl.style.backgroundPosition='center';
      prevEl.style.backgroundImage=r&&r.base_image?'url("'+String(r.base_image).replace(/"/g,'%22')+'")':'';
    }
  }

  _attachZoom(wrap,content){
    const ptrs=new Map();
    const zSelf=this;
    let scale=1,tx=0,ty=0,lastDist=0,lastTap=0;
    const apply=function(){
      const r=wrap.getBoundingClientRect();
      const maxX=(scale-1)*r.width/2,maxY=(scale-1)*r.height/2;
      tx=Math.max(-maxX,Math.min(maxX,tx));
      ty=Math.max(-maxY,Math.min(maxY,ty));
      content.style.transform=scale>1?'translate('+tx+'px,'+ty+'px) scale('+scale+')':'';
      wrap.style.touchAction=scale>1?'none':(zSelf._wrapTA||'');
      zSelf._zoomScale=scale;
    };
    wrap.addEventListener('pointerdown',function(e){
      ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(ptrs.size===2){const a=[...ptrs.values()];lastDist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}
    });
    wrap.addEventListener('pointermove',function(e){
      if(!ptrs.has(e.pointerId))return;
      const p=ptrs.get(e.pointerId);
      if(ptrs.size===2){
        ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
        const a=[...ptrs.values()];
        const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
        if(lastDist>0){scale=Math.max(1,Math.min(4,scale*d/lastDist));apply();}
        lastDist=d;
        e.preventDefault();
      }else if(ptrs.size===1&&scale>1){
        tx+=e.clientX-p.x;ty+=e.clientY-p.y;
        ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
        apply();
        e.preventDefault();
      }
    });
    const end=function(e){
      ptrs.delete(e.pointerId);
      lastDist=0;
      const now=Date.now();
      if(now-lastTap<300){scale=1;tx=0;ty=0;apply();} // double tap resets
      lastTap=now;
    };
    wrap.addEventListener('pointerup',end);
    wrap.addEventListener('pointercancel',function(e){ptrs.delete(e.pointerId);lastDist=0;});
    wrap.addEventListener('wheel',function(e){ // desktop: Ctrl+wheel
      if(!e.ctrlKey)return;
      e.preventDefault();
      scale=Math.max(1,Math.min(4,scale*(e.deltaY<0?1.15:0.87)));
      apply();
    },{passive:false});
  }

  _attachSlider(el,z){
    const self=this,sl=z.slider;
    el.style.touchAction='none';
    el.dataset.rocSlider='1';
    const horiz=sl.direction==='horizontal';
    const fill=document.createElement('div');
    fill.className='zslider-fill';
    fill.style.cssText='position:absolute;pointer-events:none;background:'+(sl.color||'rgba(255,255,255,0.28)')+';opacity:0;transition:opacity .2s;'+(horiz?'left:0;top:0;bottom:0;width:0%;':'left:0;right:0;bottom:0;height:0%;');
    el.appendChild(fill);
    // Value bubble — precise readout while dragging
    const bub=document.createElement('div');
    bub.className='zslider-bubble';
    bub.style.cssText='position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);pointer-events:none;background:rgba(0,0,0,0.78);color:#fff;font-family:monospace;font-size:12px;font-weight:600;padding:3px 9px;border-radius:10px;opacity:0;transition:opacity .15s;white-space:nowrap;z-index:5;';
    el.appendChild(bub);
    // min/max: explicit slider config → entity attributes (climate min_temp/max_temp,
    // number min/max) → generic 0–100. Keeps climate sliders in a sane range.
    const _range=function(){
      const dom=sl.entity.split('.')[0];
      const attr=(self._hass&&self._hass.states[sl.entity]&&self._hass.states[sl.entity].attributes)||{};
      if(dom==='climate')return[sl.min??attr.min_temp??7,sl.max??attr.max_temp??35];
      if(dom==='number'||dom==='input_number')return[sl.min??attr.min??0,sl.max??attr.max??100];
      return[sl.min??0,sl.max??100];
    };
    const _fmtVal=function(p){
      const dom=sl.entity.split('.')[0];
      if(dom==='light'||dom==='cover'||dom==='fan'||dom==='media_player')return Math.round(p*100)+' %';
      const r=_range();
      if(dom==='climate')return(Math.round((r[0]+p*(r[1]-r[0]))*2)/2)+' °';
      return String(Math.round((r[0]+p*(r[1]-r[0]))*100)/100);
    };
    let active=false,moved=false,pct=0,sx=0,sy=0,lastSent=0;
    const calc=function(ev){
      const r=el.getBoundingClientRect();
      let p=horiz?(ev.clientX-r.left)/r.width:1-(ev.clientY-r.top)/r.height;
      if(sl.invert)p=1-p;
      return Math.max(0,Math.min(1,p));
    };
    const apply=function(p){
      const h=self._hass;if(!h)return;
      const ent=sl.entity,dom=ent.split('.')[0];
      const _r=_range(),mn=_r[0],mx=_r[1];
      if(dom==='light')h.callService('light','turn_on',{entity_id:ent,brightness_pct:Math.round(p*100)});
      else if(dom==='cover')h.callService('cover','set_cover_position',{entity_id:ent,position:Math.round(p*100)});
      else if(dom==='fan')h.callService('fan','set_percentage',{entity_id:ent,percentage:Math.round(p*100)});
      else if(dom==='media_player')h.callService('media_player','volume_set',{entity_id:ent,volume_level:Math.round(p*100)/100});
      else if(dom==='number'||dom==='input_number')h.callService(dom,'set_value',{entity_id:ent,value:Math.round((mn+p*(mx-mn))*100)/100});
      else if(dom==='climate')h.callService('climate','set_temperature',{entity_id:ent,temperature:Math.round((mn+p*(mx-mn))*2)/2});
      else console.warn('[room-overlay-card] slider: unsupported domain',dom);
    };
    el.addEventListener('pointerdown',function(e){
      if(self._config.test_mode)return;
      active=true;moved=false;sx=e.clientX;sy=e.clientY;
      try{el.setPointerCapture(e.pointerId);}catch(_){}
    });
    el.addEventListener('pointermove',function(e){
      if(!active)return;
      if(!moved&&Math.abs(horiz?e.clientX-sx:e.clientY-sy)<6)return;
      moved=true;
      pct=calc(e);
      fill.style.opacity='1';
      if(horiz)fill.style.width=(pct*100).toFixed(1)+'%';
      else fill.style.height=(pct*100).toFixed(1)+'%';
      bub.textContent=_fmtVal(pct);bub.style.opacity='1';
      if(sl.live){const now=Date.now();if(now-lastSent>250){lastSent=now;apply(pct);}}
    });
    el.addEventListener('pointerup',function(e){
      if(!active)return;
      active=false;
      if(moved){el._rocSlid=true;e.stopPropagation();apply(pct);setTimeout(function(){el._rocSlid=false;},400);}
      setTimeout(function(){fill.style.opacity='0';bub.style.opacity='0';},250);
    });
    el.addEventListener('pointercancel',function(){active=false;fill.style.opacity='0';bub.style.opacity='0';});
  }

  // Drag the vertical cover rail -> cover.set_cover_position (throttled, live).
  _attachCoverRail(rec){
    const self=this,el=rec.rail,cc=rec.cfg,horiz=rec.horiz;
    el.style.touchAction='none';
    let active=false,pct=0,lastSent=0;
    const calc=function(ev){const r=el.getBoundingClientRect();let p=horiz?((ev.clientX-r.left)/r.width):(1-(ev.clientY-r.top)/r.height);return Math.max(0,Math.min(1,p));};
    const paint=function(p){const v=(Math.round(p*1000)/10);if(rec.fill){if(horiz)rec.fill.style.width=v+'%';else rec.fill.style.height=v+'%';}if(rec.thumb){if(horiz)rec.thumb.style.left=v+'%';else rec.thumb.style.bottom=v+'%';}if(rec.pct)rec.pct.textContent=Math.round(p*100)+' %';};
    const send=function(p){const h=self._hass;if(!h)return;h.callService('cover','set_cover_position',{entity_id:cc.entity,position:Math.round(p*100)});};
    el.addEventListener('pointerdown',function(e){if(self._config&&self._config.test_mode)return;active=true;e.stopPropagation();try{el.setPointerCapture(e.pointerId);}catch(_){}rec._userHold=Date.now();pct=calc(e);paint(pct);});
    el.addEventListener('pointermove',function(e){if(!active)return;e.stopPropagation();rec._userHold=Date.now();pct=calc(e);paint(pct);const now=Date.now();if(now-lastSent>250){lastSent=now;send(pct);}});
    el.addEventListener('pointerup',function(e){if(!active)return;active=false;e.stopPropagation();rec._userHold=Date.now();send(pct);});
    el.addEventListener('pointercancel',function(){active=false;});
  }

  // Cover control -> toggle visibility (reveal on blind tap; only one shown at a time).
  _toggleCoverPop(id){
    const rec=this._ccEls&&this._ccEls[id];if(!rec||rec.mode==='dock')return;
    const showing=rec.root.style.display!=='none';
    for(const k in this._ccEls){if(this._ccEls[k].mode!=='dock')this._ccEls[k].root.style.display='none';}
    if(!showing)rec.root.style.display='';
  }

  getGridOptions(){
    // `rows` intentionally NOT defined — the card's height comes from
    // aspect_ratio (padding-bottom). Declaring rows makes the grid cell
    // smaller than the rendered card, so following cards overlap it.
    return{columns:12,min_columns:6};
  }

  _makeResizable(el,onResize){
    // 6 handles: 4 corners + right edge + bottom edge
    const hs=[
      {p:'top:-6px;left:-6px',c:'nw-resize',w:-1,h:-1,ml:true,mt:true},
      {p:'top:-6px;right:-6px',c:'ne-resize',w:1,h:-1,ml:false,mt:true},
      {p:'bottom:-6px;left:-6px',c:'sw-resize',w:-1,h:1,ml:true,mt:false},
      {p:'bottom:-6px;right:-6px',c:'se-resize',w:1,h:1,ml:false,mt:false},
      {p:'top:calc(50% - 5px);right:-6px',c:'e-resize',w:1,h:0,ml:false,mt:false},
      {p:'left:calc(50% - 5px);bottom:-6px',c:'s-resize',w:0,h:1,ml:false,mt:false},
    ];
    el.style.overflow='visible';
    const self=this;
    hs.forEach(function(hd){
      const h=document.createElement('div');
      h.className='roc-rh';
      h.style.cssText='position:absolute;'+hd.p+';width:10px;height:10px;background:var(--primary-color,#03a9f4);border:2px solid #fff;border-radius:2px;z-index:1000;cursor:'+hd.c+';box-sizing:border-box;pointer-events:auto;display:none;';
      el.appendChild(h);
      h.style.touchAction='none'; // Pointer Events also cover touch (tablet resize)
      h.addEventListener('mousedown',function(e){e.stopPropagation();e.preventDefault();}); // keep the host's drag handlers quiet
      h.addEventListener('touchstart',function(e){e.stopPropagation();},{passive:true});
      h.addEventListener('pointerdown',function(e){
        e.stopPropagation();e.preventDefault();
        const cont=self.shadowRoot.querySelector('.content');if(!cont)return;
        const rect=cont.getBoundingClientRect();
        const sx=e.clientX,sy=e.clientY;
        const st=parseFloat(el.style.top)||0,sl=parseFloat(el.style.left)||0;
        const sw=parseFloat(el.style.width)||10,sh=parseFloat(el.style.height)||10;
        function onMove(ev){
          const dx=(ev.clientX-sx)/rect.width*100,dy=(ev.clientY-sy)/rect.height*100;
          const snap=function(v){return ev.altKey?v:Math.round(v*2)/2;}; // 0.5 % grid, Alt = free
          if(hd.w!==0){const nw=Math.max(2,snap(sw+hd.w*dx));el.style.width=nw.toFixed(1)+'%';if(hd.ml)el.style.left=snap(sl+dx).toFixed(1)+'%';}
          if(hd.h!==0){const nh=Math.max(2,snap(sh+hd.h*dy));el.style.height=nh.toFixed(1)+'%';if(hd.mt)el.style.top=snap(st+dy).toFixed(1)+'%';}
        }
        function onUp(){document.removeEventListener('pointermove',onMove);document.removeEventListener('pointerup',onUp);document.removeEventListener('pointercancel',onUp);onResize(el.style.top,el.style.left,el.style.width,el.style.height);}
        document.addEventListener('pointermove',onMove);document.addEventListener('pointerup',onUp);document.addEventListener('pointercancel',onUp);
      });
    });
  }

  // Resize for a glow's edit-mode chrome box. Not _makeResizable: top/left is
  // the CENTRE here, so a handle drag grows the box on both sides (hence ×200,
  // not ×100), a circle resizes on one axis and keeps aspect-ratio, and the
  // callback speaks size/width/height rather than a top/left/width/height rect.
  _makeGlowResizable(el,shape,onResize){
    const self=this;
    const box=(shape==='ellipse'||shape==='wash');
    const hs=box?[{p:'top:calc(50% - 7px);right:-7px',c:'ew-resize',w:1,h:0},
                  {p:'left:calc(50% - 7px);bottom:-7px',c:'ns-resize',w:0,h:1},
                  {p:'bottom:-7px;right:-7px',c:'nwse-resize',w:1,h:1}]
                :[{p:'bottom:-7px;right:-7px',c:'nwse-resize',w:1,h:1}];
    hs.forEach(function(hd){
      const h=document.createElement('div');
      h.className='roc-rh';
      h.style.cssText='position:absolute;'+hd.p+';width:13px;height:13px;background:var(--primary-color,#03a9f4);border:2px solid #fff;border-radius:50%;z-index:1000;cursor:'+hd.c+';box-sizing:border-box;pointer-events:auto;touch-action:none;display:none;';
      el.appendChild(h);
      h.addEventListener('mousedown',function(e){e.stopPropagation();e.preventDefault();});
      h.addEventListener('touchstart',function(e){e.stopPropagation();},{passive:true});
      h.addEventListener('pointerdown',function(e){
        e.stopPropagation();e.preventDefault();
        const cont=self.shadowRoot.querySelector('.content');if(!cont)return;
        const rect=cont.getBoundingClientRect();
        const sx=e.clientX,sy=e.clientY;
        const sw=parseFloat(el.style.width)||10;
        const sh=parseFloat(el.style.height)||sw;
        function onMove(ev){
          const dx=(ev.clientX-sx)/rect.width*200,dy=(ev.clientY-sy)/rect.height*200;
          const snap=function(v){return ev.altKey?v:Math.round(v*2)/2;};
          if(!box){
            const nw=Math.max(2,snap(sw+Math.max(dx,dy)));
            el.style.width=nw.toFixed(1)+'%';
          }else{
            if(hd.w)el.style.width=Math.max(2,snap(sw+dx)).toFixed(1)+'%';
            if(hd.h)el.style.height=Math.max(2,snap(sh+dy)).toFixed(1)+'%';
          }
        }
        function onUp(){
          document.removeEventListener('pointermove',onMove);
          document.removeEventListener('pointerup',onUp);
          document.removeEventListener('pointercancel',onUp);
          onResize(el.style.width,box?el.style.height:null);
        }
        document.addEventListener('pointermove',onMove);
        document.addEventListener('pointerup',onUp);
        document.addEventListener('pointercancel',onUp);
      });
    });
  }

  _makeDraggable(handle,onDrop,target){
    const self=this;
    const el=target||handle; // the element that moves (a grip can move its parent)
    let dragOccurred=false;
    handle.addEventListener('mousedown',function(e){
      if(e.button!==0)return;
      if(target){e.stopPropagation();e.preventDefault();}
      const cont=self.shadowRoot.querySelector('.content');
      if(!cont)return;
      const rect=cont.getBoundingClientRect();
      const startX=e.clientX,startY=e.clientY;
      const startTop=parseFloat(el.style.top)||0,startLeft=parseFloat(el.style.left)||0;
      const cands=self._snapCandidates(el);
      const box=self._snapBox(el,rect,startTop,startLeft);
      let moved=false;
      function onMove(e){
        const dx=e.clientX-startX,dy=e.clientY-startY;
        if(!moved&&Math.sqrt(dx*dx+dy*dy)<5)return;
        moved=true;e.preventDefault();e.stopPropagation();
        const sp=self._snapPos(
          Math.max(0,Math.min(98,startTop+dy/rect.height*100)),
          Math.max(0,Math.min(98,startLeft+dx/rect.width*100)),
          e.altKey,cands,box);
        el.style.top=sp.t.toFixed(1)+'%';
        el.style.left=sp.l.toFixed(1)+'%';
      }
      function onUp(){document.removeEventListener('mousemove',onMove);document.removeEventListener('mouseup',onUp);self._hideGuides();if(moved){dragOccurred=true;setTimeout(function(){dragOccurred=false;},400);onDrop(el.style.top,el.style.left);}}
      document.addEventListener('mousemove',onMove);document.addEventListener('mouseup',onUp);
    });
    handle.addEventListener('touchstart',function(e){
      const cont=self.shadowRoot.querySelector('.content');if(!cont)return;
      if(target)e.stopPropagation();
      const rect=cont.getBoundingClientRect();
      const t0=e.touches[0],startX=t0.clientX,startY=t0.clientY;
      const startTop=parseFloat(el.style.top)||0,startLeft=parseFloat(el.style.left)||0;
      let moved=false;
      const tCands=self._snapCandidates(el),tBox=self._snapBox(el,rect,startTop,startLeft);
      function onTMove(e){const t=e.touches[0],dx=t.clientX-startX,dy=t.clientY-startY;if(!moved&&Math.sqrt(dx*dx+dy*dy)<5)return;moved=true;e.preventDefault();e.stopPropagation();const sp=self._snapPos(Math.max(0,Math.min(98,startTop+dy/rect.height*100)),Math.max(0,Math.min(98,startLeft+dx/rect.width*100)),false,tCands,tBox);el.style.top=sp.t.toFixed(1)+'%';el.style.left=sp.l.toFixed(1)+'%';}
      function onTEnd(){handle.removeEventListener('touchmove',onTMove);handle.removeEventListener('touchend',onTEnd);self._hideGuides();if(moved){dragOccurred=true;setTimeout(function(){dragOccurred=false;},400);onDrop(el.style.top,el.style.left);}}
      handle.addEventListener('touchmove',onTMove,{passive:false});handle.addEventListener('touchend',onTEnd);
    },{passive:true});
    // Suppress click after drag — capture phase fires before zone/icon tap listeners
    el.addEventListener('click',function(e){if(dragOccurred){e.stopImmediatePropagation();e.preventDefault();dragOccurred=false;}},true);
  }

  // Inject the pill shape + border transition into the slider's own shadow root.
  // Colours (--bsc-background / --bsc-border-color) are set inline on the host so
  // they stay authoritative over this stylesheet and can update live.
  // Native light pill gestures (v6.17.0). Pointer events only; touch-action:
  // pan-y on the pill lets a vertical page scroll through untouched.
  //  tap → toggle · horizontal drag → brightness (dimmable lights) · hold → more-info
  _wireLcPill(rec){
    const self=this,el=rec.el;
    let sx=0,sy=0,pid=null,dragging=false,moved=false,held=false,holdT=null,pct=0;
    const dimmable=function(){return lcIsDimmable(self._hass&&self._hass.states[rec.entity]);};
    const pctAt=function(x){const r=el.getBoundingClientRect();return r.width>0?Math.max(0,Math.min(100,Math.round((x-r.left)/r.width*100))):0;};
    const paint=function(p){if(rec.fill)rec.fill.style.width=p+'%';if(rec.val)rec.val.textContent=p>0?p+' %':'';el.classList.toggle('on',p>0);};
    const reset=function(){clearTimeout(holdT);holdT=null;pid=null;dragging=false;el.classList.remove('dragging');};
    el.addEventListener('pointerdown',function(ev){
      if(ev.button!=null&&ev.button>0)return;
      ev.stopPropagation();
      pid=ev.pointerId;sx=ev.clientX;sy=ev.clientY;dragging=false;moved=false;held=false;
      clearTimeout(holdT);
      holdT=setTimeout(function(){
        if(pid===null||dragging||moved)return;
        held=true;
        self._exec({action:'more-info',entity:rec.entity});
      },Number(self._config&&self._config.hold_delay)||500);
    });
    el.addEventListener('pointermove',function(ev){
      if(pid===null||ev.pointerId!==pid)return;
      const dx=ev.clientX-sx,dy=ev.clientY-sy;
      if(!dragging){
        if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){moved=true;reset();return;} // page scroll
        if(Math.abs(dx)>8&&Math.abs(dx)>=Math.abs(dy)){
          moved=true;clearTimeout(holdT);
          if(!dimmable())return;
          dragging=true;el.classList.add('dragging');
          try{el.setPointerCapture(pid);}catch(_){}
        }
      }
      if(dragging){ev.preventDefault();ev.stopPropagation();pct=pctAt(ev.clientX);paint(pct);}
    });
    el.addEventListener('pointerup',function(ev){
      if(pid===null||ev.pointerId!==pid)return;
      ev.stopPropagation();
      const wasDrag=dragging,wasMoved=moved,wasHeld=held;
      reset();
      if(!self._hass)return;
      if(wasDrag){
        rec.userUntil=Date.now()+1500; // ignore the stale state for a moment so the fill doesn't jump back
        if(pct<1)self._hass.callService('light','turn_off',{entity_id:rec.entity});
        else self._hass.callService('light','turn_on',{entity_id:rec.entity,brightness_pct:pct});
        return;
      }
      if(!wasMoved&&!wasHeld)self._exec({action:'toggle',entity:rec.entity});
    });
    el.addEventListener('pointercancel',reset);
    el.addEventListener('click',function(ev){ev.stopPropagation();}); // never reach the room tap_action
    el.addEventListener('keydown',function(ev){
      if(!self._hass)return;
      if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();self._exec({action:'toggle',entity:rec.entity});return;}
      if((ev.key==='ArrowRight'||ev.key==='ArrowLeft')&&dimmable()){
        ev.preventDefault();
        const cur=lcPillPct(self._hass.states[rec.entity]);
        const nx=Math.max(0,Math.min(100,cur+(ev.key==='ArrowRight'?10:-10)));
        rec.userUntil=Date.now()+1500;paint(nx);
        if(nx<1)self._hass.callService('light','turn_off',{entity_id:rec.entity});
        else self._hass.callService('light','turn_on',{entity_id:rec.entity,brightness_pct:nx});
      }
    });
  }
  _syncLcToggleHeights(){
    if(!this._lcToggles||!this._lcToggles.length||!this.shadowRoot)return;
    const host=this.shadowRoot.querySelector('.roc-lc [data-lc-card]');
    if(!host)return; // no sliders present → toggles keep their configured height
    const h=host.offsetHeight;
    if(h>0)for(const t of this._lcToggles){try{t.el.style.height=h+'px';}catch(_){}}
  }
  // Embedded HA cards survive a re-render (8.0.3) and a visit to another room (8.0.4). A room
  // switch, the overview and every setConfig() rebuild the card's DOM; creating every embedded card
  // again cost a full card boot each time, and card-mod registers a document listener per card
  // instance that it never removes. Every card is an entry {wrap, el, cb, gen, scope} in a pool keyed
  // by its config JSON; mounting an identical config moves an entry that this render has not used yet
  // into the new DOM and hands it the current hass BEFORE it is attached — the order in which Home
  // Assistant re-attaches a cached dashboard view (hui-root's _viewCache), so a card that works on a
  // dashboard with tabs works here. A parked card is out of the document: it gets no hass, and its
  // disconnectedCallback has stopped its timers, animations and subscriptions.
  // scope 'nav': the room strip outlives a render (kept on a switch, parked on a page without one)
  // and owns its cards — nothing else may take them out of it.
  _haCard(cfg,onReady,scope){
    if(!cfg||!cfg.type)return null;
    let k;try{k=(scope||'')+JSON.stringify(cfg);}catch(_){return makeHACard(cfg,onReady);}
    if(!this._haPool)this._haPool=new Map();
    let list=this._haPool.get(k);if(!list)this._haPool.set(k,list=[]);
    const gen=this._renderGen;
    let e=list.find(function(x){return x.gen!==gen;});
    if(e&&e.el&&e.el.localName==='hui-error-card'){list.splice(list.indexOf(e),1);e=null;} // an error is worth another try
    if(e){e.gen=gen;e.cb=onReady;if(e.el&&onReady)onReady(e.el);return e.wrap;}
    e={wrap:null,el:null,cb:onReady,gen:gen,scope:scope||''};
    e.wrap=makeHACard(cfg,function(el){e.el=el;if(e.cb)e.cb(el);});
    if(!e.wrap)return null;
    list.push(e);
    return e.wrap;
  }
  // At the start of a render; `last` is the generation of the previous one, whose cards all stay.
  // Of the older ones the ROC_HA_PARK most recently shown stay — none after a config change, when
  // they may not be configured any more. A parked card is taken out of the DOM it was shown in, or it
  // would keep that whole tree in memory. The strip's cards stay as long as the strip has them.
  _haTrim(last){
    const P=this._haPool;if(!P)return;
    const max=this._haNewCfg?0:ROC_HA_PARK;this._haNewCfg=false;
    const sr=this.shadowRoot,st=this._navStash&&this._navStash.el,old=[];
    P.forEach(function(list){list.forEach(function(e){if(e.scope!=='nav'&&e.gen<last)old.push(e);});});
    old.sort(function(a,b){return b.gen-a.gen;});
    const drop=new Set(old.slice(max));
    old.forEach(function(e){if(!drop.has(e)&&e.wrap.parentNode)e.wrap.remove();});
    P.forEach(function(list,k){
      const l=list.filter(function(e){return e.scope==='nav'?((sr&&sr.contains(e.wrap))||(st&&st.contains(e.wrap))):!drop.has(e);});
      if(l.length)P.set(k,l);else P.delete(k);
    });
  }
  _injectLcStyle(el,bgOff,col){
    if(!el)return null;
    // a reused slider (8.0.3) already carries the style: restyle it in place
    const ex=el.shadowRoot&&el.shadowRoot.querySelector('style[data-roc-lc]');
    if(ex){ex.textContent=lcSliderCss(bgOff,col);return ex;}
    const st=document.createElement('style');
    st.setAttribute('data-roc-lc','');
    st.textContent=lcSliderCss(bgOff,col);
    const attach=function(n){
      const sr=el.shadowRoot;
      if(sr){if(!sr.querySelector('style[data-roc-lc]'))sr.appendChild(st);return;}
      if(n<20)setTimeout(function(){attach(n+1);},50);
    };
    attach(0);
    return st;
  }

  // Geometry-only restyle, for ResizeObserver callbacks. The RO used to call
  // the full _update(), i.e. a complete state pass — every overlay, zone,
  // badge, icon, label and gauge re-evaluated — triggered by a pure geometry
  // event, once per frame during a window drag or an opening keyboard. Only
  // three things in _update() actually depend on the box: %-based icon sizes,
  // %-based label font sizes, and the day/night gauge slat pattern (which
  // measures its own height and is entangled with the state value, so that one
  // case still delegates to the full pass).
  _applyResizeStyles(){
    if(!this._rendered||!this._config)return;
    if(this._hasDayNightGauge){if(this._hass&&this._visible)this._update();return;}
    if(!this._needsCardWidth)return;
    const c=this._roomCfg||this._config;
    const w=this.offsetWidth||300;
    for(const ico of(c.icons||[])){
      const haicon=this._icoIconEls[ico.id];if(!haicon)continue;
      const sz=resolveSize(tApply(ico,this._tier).size||ico.size||'20px',w);
      if(sz&&haicon.style.getPropertyValue('--mdc-icon-size')!==sz){haicon.style.setProperty('--mdc-icon-size',sz);haicon.style.width=sz;haicon.style.height=sz;}
    }
    for(const vw of(c.vacuum_widgets||[])){
      const vel=this._vwEls[vw.id];if(!vel)continue;
      const vsz=resolveSize(tApply(vw,this._tier).size||vw.size||'44px',w);
      if(vsz&&vel.style.width!==vsz){vel.style.width=vsz;vel.style.height=vsz;}
    }

    for(const lbl of(c.labels||[])){
      const el=this._lblEls[lbl.id];if(!el)continue;
      const raw=tApply(lbl,this._tier).font_size||lbl.font_size;
      if(raw){const fs=resolveSize(raw,w);if(fs)setSt(el,'fontSize',fs);}
    }
  }

  // v6.25.0: nav minis draw their images from HQ-resampled copies (rocHqUrl).
  // _miniScale is set by the parent's ResizeObserver; the box is measured in
  // _hqRefresh (not per _update — no layout read on every state change).
  _hq(url){
    const c=this._config,b=this._hqBox;
    if(!url||!c||!c._roc_mini||!b)return url;
    const self=this;
    return rocHqUrl(url,b.w,b.h,function(){self._hqRefresh();});
  }
  _hqRefresh(){
    if(!this._config||!this._config._roc_mini)return;
    clearTimeout(this._hqT);const self=this;
    this._hqT=setTimeout(function(){
      if(!self.isConnected||!(self._miniScale>0))return;
      const st=self._elContent&&self._elContent();if(!st||!st.offsetWidth)return;
      const d=(window.devicePixelRatio||1)*self._miniScale;
      self._hqBox={w:st.offsetWidth*d,h:st.offsetHeight*d};
      const c=self._roomCfg||self._config;
      if(self._baseEl&&c.base_image&&!c.base_camera&&!(c.base_image_conditions&&c.base_image_conditions.length)){
        const bg="url('"+escUrl(self._hq(c.base_image))+"')";
        if(self._baseEl.style.backgroundImage!==bg)self._baseEl.style.backgroundImage=bg;
      }
      if(self._hass)try{self._update();}catch(_){}
    },60);
  }
  _update(){
    if(!this._hass||!this._config||!this._rendered||this._rocErr)return;
    // Throttled root-height re-check piggybacked on state updates: leaving
    // dashboard edit mode removes HA's card-actions bar WITHOUT resizing the
    // scroller or recreating the card — no observer fires, and the card would
    // stay pinned at the shorter edit-mode height. State updates tick steadily,
    // and the pin early-outs when nothing changed, so this is nearly free.
    const _pcNow=Date.now();
    if(!this._lastPinCheck||_pcNow-this._lastPinCheck>1000){this._lastPinCheck=_pcNow;this._requestPin('state-update');}
    const s=this._hass.states;
    const cAll=this._config;
    const c=this._roomCfg||roomMerge(cAll,this._roomIdx); // active room view
    // room_entity follow (e.g. Bermuda area sensor) — manual switches hold priority.
    // follow_mode: always (default) | initial (only the first match after load) | manual (button/action only) | overview (rocHereTick)
    const _reId=this._roomEntityId();
    const _fMode=cAll.follow_mode||'always';
    if(_reId&&Array.isArray(cAll.rooms)&&cAll.rooms.length&&_fMode!=='manual'&&_fMode!=='overview'&&!(_fMode==='initial'&&this._followInit)){
      const ri=roomMatch(cAll,s[_reId]?.state);
      if(ri>=0){
        this._followInit=true;
        if(ri!==this._roomIdx&&Date.now()>this._manualHoldUntil){
          this._switchRoom(ri,0,false);
          return;
        }
      }
    }
    if(this._ovActive)this._updateOverview(s);
    if(this._fpActive&&this._fpInst)this._fpInst.setHass(this._hass);
    // Follow button: accent colour while we're away from the presence room
    if(this._navFollowEl&&_reId){
      const _fri=roomMatch(cAll,s[_reId]?.state);
      setSt(this._navFollowEl,'color',(_fri>=0&&_fri!==this._roomIdx)?'var(--primary-color,#03a9f4)':'');
    }
    // Re-render when the active layout profile changes (resize / rotation)
    let _rtNow=rocProfile(cAll,this._vpW(),this._vpH());
    if((c.test_mode??false)&&this._profFlipped)_rtNow=(_rtNow==='portrait')?'landscape':'portrait';
    const _tierNow=(c.test_mode??false)?null:_rtNow;
    if(_tierNow!==this._tier||_rtNow!==this._vt){this._rendered=false;this._render();return;}
    // Live viewport/profile readout in test mode (updates on resize without re-render)
    if(this._tmInfoEl)this._tmInfoEl.innerHTML='&#128208; '+Math.round(this._vpW())+'&#215;'+Math.round(this._vpH())+'<br><span style="font-weight:normal;opacity:0.85;">profile: '+_rtNow+'</span>';
    const flipped=(c.test_mode??false)&&this._testFlipped;
    if(this._baseEl){
      let _bf=flipped?null:bmFilter(c.brightness_model,s,this._sortedBmFg);
      if(_bf===null)_bf=c.filter_conditions?.length?(flipped?resolveFilterInverted(c.filter_conditions,s):resolveFilter(c.filter_conditions,s)):'none';
      setSt(this._baseEl,'filter',_bf);
      // Conditional base image (static images only — base_camera drives its own refresh)
      if(c.base_image_conditions?.length&&!c.base_camera){
        let _bimg=c.base_image;
        for(const bc of c.base_image_conditions){
          if(bc.condition===undefined){_bimg=bc.image;continue;}
          if(evalCond(bc.condition,s)){_bimg=bc.image;break;}
        }
        if(_bimg){const _bbg='url(\''+escUrl(this._hq(_bimg))+'\')';if(this._baseEl.style.backgroundImage!==_bbg)this._baseEl.style.backgroundImage=_bbg;}
      }
    }
    for(const ov of(c.overlays||[])){
      const el=this._ovEls[ov.id];if(!el)continue;
      const gShow=!ov.group||(this._groupState[ov.group]??true);
      this._setGrpVis(el,gShow);
      if(!gShow)continue;
      if(ov.visible_template!==undefined)setSt(el,'display',(this._tmplVis['o:'+ov.id]??true)?'':'none');
      else if(rocHasVis(ov))setSt(el,'display',rocVisOk(ov,s)?'':'none'); // 7.0.1: `visible` on an overlay was ignored
      const img=this._hq(this._ovImg(ov));
      if(img){const bg='url(\''+escUrl(img)+'\')';if(el.style.backgroundImage!==bg)el.style.backgroundImage=bg;}
      const rawOp=ov.conditions?.opacity?Number(resolveVal(ov.conditions.opacity,s,0)):1;
      const showOp=flipped?String(rawOp>0.5?0:1):String(rawOp);if(parseFloat(showOp)>0&&ov.animation){el.style.animation='roc-'+ov.animation+' '+(ov.animation==='blink'?'1s step-end':'2s ease-in-out')+' infinite';el.style.opacity='';}else{el.style.animation='none';el.style.opacity=showOp;}
      let _ovF=ov.conditions?.filter?resolveVal(ov.conditions.filter,s,'none'):'none';
      if(ov.color_from){
        // Tint the overlay toward the light's current colour
        const _cf=s[ov.color_from];
        if(_cf&&_cf.state==='on'){
          const _rgb=_cf.attributes.rgb_color||(_cf.attributes.color_temp_kelvin?kelvinToRgb(_cf.attributes.color_temp_kelvin):null);
          if(_rgb)_ovF=tintFilter(_rgb);
        }
      }
      setSt(el,'filter',_ovF);
      if(ov.transform){
        const _tfr=tfResolve(ov.transform,ov.transform.entity?s[ov.transform.entity]:null);
        if(_tfr){
          setSt(el,'transform',_tfr.transform||'');
          // Only a spin block owns the animation slot; map/range modes leave the
          // overlay's own pulse/blink alone.
          if(ov.transform.spin)setSt(el,'animation',_tfr.animation==='none'?'none':_tfr.animation);
        }
      }
    }
    // Light glow -- colour from the light itself, strength from its brightness
    for(const g0 of(c.glows||[])){
      const gel=this._glowEls[g0.id];if(!gel)continue;
      const g=tApply(g0,this._tier);
      const gShow=!g.group||(this._groupState[g.group]??true);
      this._setGrpVis(gel,gShow);
      if(!gShow)continue;
      // `visible:` was documented (and in the editor's YAML box label) since
      // v6.8.0 but never actually evaluated here — only `visible_template`
      // worked, via _setupTemplates() setting display directly. Mirror the
      // icon loop above.
      const gShow2=g.visible_template!==undefined?(this._tmplVis['gw:'+g0.id]??true):rocVisOk(g,s);
      this._setVis(gel,gShow2,'',g.fade,g.slide);
      const gst=g.entity?s[g.entity]:null;
      let gOn=!!gst&&gst.state!=='off'&&gst.state!=='unavailable'&&gst.state!=='unknown';
      if(flipped)gOn=!gOn;
      let gOp=0;
      if(gOn){
        const br=(gst&&gst.attributes)?gst.attributes.brightness:null;
        const frac=(br==null||flipped)?1:Math.max(0,Math.min(1,br/255));
        const minb=g.min_brightness??0;
        gOp=(br!=null&&!flipped&&br<minb)?0:(g.intensity==null?0.7:Number(g.intensity))*frac;
      }
      // Edit mode keeps every glow visible (and grabbable) even with its light off
      if((c.test_mode??false)&&gOp<0.25)gOp=0.25;
      setSt(gel,'opacity',Math.max(0,Math.min(1,gOp)).toFixed(3));
      const gfx=this._glowFxEls[g0.id];
      if(gfx&&gOp>0){
        const gbg=glowBg(g,glowRgb(g,gst));
        if(gfx.dataset.gwBg!==gbg){gfx.dataset.gwBg=gbg;gfx.style.backgroundImage=gbg;}
      }
    }
    // Weather overlay
    if(this._wxEl&&c.weather_overlay){
      const wx=typeof c.weather_overlay==='string'?{entity:c.weather_overlay}:c.weather_overlay;
      let eff=wx.effect&&wx.effect!=='auto'?wx.effect:null;
      if(!eff&&wx.entity){
        const wst=s[wx.entity]?.state;
        eff=({rainy:'rain',pouring:'rain-heavy','lightning-rainy':'rain-lightning',lightning:'lightning',hail:'snow-heavy',snowy:'snow','snowy-rainy':'snow',fog:'fog'})[wst]||null;
      }
      const effCls=({'rain':' wx-rain','rain-heavy':' wx-rain wx-heavy','rain-lightning':' wx-rain wx-lightning','lightning':' wx-lightning','snow':' wx-snow','snow-heavy':' wx-snow wx-heavy','fog':' wx-fog'})[eff]||'';
      const wcls='layer wx'+effCls;
      if(this._wxEl.className!==wcls)this._wxEl.className=wcls;
      // Per-effect default opacity — snow needs more presence than rain
      const _defOp=({'rain':0.45,'rain-heavy':0.55,'rain-lightning':0.5,'lightning':0.6,'snow':0.7,'snow-heavy':0.8,'fog':0.5})[eff]??0.45;
      setSt(this._wxEl,'opacity',effCls?String(wx.opacity??_defOp):'0');
    }
    // Group panels (fade via visibility/opacity)
    for(const g of(c.groups||[])){
      if(g.style&&this._grpPanelEls[g.id])this._setGrpVis(this._grpPanelEls[g.id],this._groupState[g.id]??false);
    }
    // Cockpit sections: live tile values while a panel is open (v6.8.0)
    this._updateSectionTiles();
    for(const z of(c.zones||[])){
      const el=this._zoneEls[z.id];if(!el)continue;
      const gShow=!z.group||(this._groupState[z.group]??true);
      this._setGrpVis(el,gShow);
      if(!gShow)continue;
      const zShow=z.visible_template!==undefined?(this._tmplVis['z:'+z.id]??true):rocVisOk(z,s);
      this._setVis(el,zShow,'',z.fade,z.slide);
    }
    for(const b of(c.badges||[])){
      const bel=this._bcontEls[b.id];if(!bel)continue;
      const gShow=!b.group||(this._groupState[b.group]??true);
      this._setGrpVis(bel,gShow);
      if(!gShow)continue;
      const bShow=b.visible_template!==undefined?(this._tmplVis['b:'+b.id]??true):rocVisOk(b,s);
      this._setVis(bel,bShow,'flex',b.fade,b.slide);
      const iel=this._biconEls[b.id];
      if(iel&&b.icon_color)setSt(iel,'color',resolveVal(b.icon_color,s,'white'));
      const lel=this._blabelEls[b.id];
      if(lel&&b.label&&!lel._rocTpl){const t=resolveVal(b.label,s,'');if(lel.textContent!==t)lel.textContent=t;} // 7.0.5: `label` is only the placeholder until a label_template answers
    }
    // Card width is only needed to resolve %-based icon sizes / label font
    // sizes. Reading offsetWidth is a forced layout, so skip it entirely for
    // the (common) config that uses none — _needsCardWidth is computed once
    // per render.
    const _icoW=this._needsCardWidth?(this.offsetWidth||300):0;
    for(const ico of(c.icons||[])){
      const el=this._icoEls[ico.id];if(!el)continue;
      const gShow=!ico.group||(this._groupState[ico.group]??true);
      this._setGrpVis(el,gShow);
      if(!gShow)continue;
      const iShow=ico.visible_template!==undefined?(this._tmplVis['i:'+ico.id]??true):rocVisOk(ico,s);
      this._setVis(el,iShow,'flex',ico.fade,ico.slide);
      const haicon=this._icoIconEls[ico.id];
      if(haicon){
        const sz=resolveSize(tApply(ico,this._tier).size||ico.size||'20px',_icoW);
        if(haicon.style.getPropertyValue('--mdc-icon-size')!==sz){haicon.style.setProperty('--mdc-icon-size',sz);haicon.style.width=sz;haicon.style.height=sz;}
        if(ico.color)setSt(haicon,'color',resolveVal(ico.color,s,'white'));
      }
      // Section launcher status (v6.16.0): an icon that opens a section shows
      // what's running inside it — a progress ring for the first running tile
      // that has a progress sensor, a count badge, and the active colour.
      const _sid=rocIcoSection(ico,this._config);
      if(_sid){
        const _act=rocSectionActivity(this._secResolvedTiles&&this._secResolvedTiles[_sid],s);
        const ringEl=el.querySelector('[data-ico-ring]'),badgeEl=el.querySelector('[data-ico-badge]');
        const showRing=_act.count>0&&_act.progress!==null;
        if(ringEl){
          setSt(ringEl,'display',showRing?'block':'none');
          if(showRing)ringEl.style.setProperty('--p',_act.progress+'%');
        }
        if(badgeEl){
          const bt=(_act.count>1||(_act.count===1&&!showRing))?String(_act.count):'';
          if(badgeEl.textContent!==bt)badgeEl.textContent=bt;
        }
        el.classList.toggle('ico-active',_act.count>0);
        if(haicon&&!ico.color)setSt(haicon,'color',_act.count>0?'var(--roc-active-c)':'');
      }
    }
    if(this._fpActive)rocFpDockUpdate(this); // 7.3.0: lens badges, the active lens, the pause banner
    if(this._ovActive)rocOvLensUpdate(this); // 7.9.0: the lens panels in the overview dock
    for(const vw of(c.vacuum_widgets||[])){
      const el=this._vwEls[vw.id];if(!el)continue;
      const gShow=!vw.group||(this._groupState[vw.group]??true);
      this._setGrpVis(el,gShow);
      if(!gShow)continue;
      const vShow=vw.visible_template!==undefined?(this._tmplVis['v:'+vw.id]??true):rocVisOk(vw,s);
      this._setVis(el,vShow,'flex',vw.fade,vw.slide);
      if(!vShow)continue;
      if(this._needsCardWidth){
        const vsz=resolveSize(tApply(vw,this._tier).size||vw.size||'44px',_icoW);
        if(vsz&&el.style.width!==vsz){el.style.width=vsz;el.style.height=vsz;}
      }
      const cats=(vw.vacuums||[]).map(vv=>rocVacCat(s[vv.entity]?.state));
      const vwAgg=rocVacAggregate(cats);
      if(el.dataset.vwCat!==vwAgg.overall){
        el.classList.remove('vw-rest','vw-dry','vw-wet','vw-both','vw-active','vw-error');
        el.classList.add('vw-'+vwAgg.overall);
        el.dataset.vwCat=vwAgg.overall;
      }
      const cEl=this._vwCountEls[vw.id];
      if(cEl){
        const show=vwAgg.count>=2;
        const dv=show?'inline-flex':'none';
        if(cEl.style.display!==dv)cEl.style.display=dv;
        if(show&&cEl.textContent!==String(vwAgg.count))cEl.textContent=String(vwAgg.count);
      }
    }
    for(const el of(c.elements||[])){
      const cont=this._contEls[el.id];if(!cont)continue;
      const gShow=!el.group||(this._groupState[el.group]??true);
      this._setGrpVis(cont,gShow);
      if(!gShow)continue;
      const eShow=el.visible_template!==undefined?(this._tmplVis['e:'+el.id]??true):rocVisOk(el,s);
      this._setVis(cont,eShow,'block',el.fade,el.slide);
    }
    for(const lbl of(c.labels||[])){
      const el=this._lblEls[lbl.id];if(!el)continue;
      const gShow=!lbl.group||(this._groupState[lbl.group]??true);
      this._setGrpVis(el,gShow);
      if(!gShow)continue;
      this._setVis(el,lbl.visible_template!==undefined?(this._tmplVis['l:'+lbl.id]??true):rocVisOk(lbl,s),'',lbl.fade,lbl.slide);
      const _lfsRaw=tApply(lbl,this._tier).font_size||lbl.font_size;
      if(_lfsRaw){const _fs=resolveSize(_lfsRaw,_icoW);if(_fs)setSt(el,'fontSize',_fs);}
      if(lbl.template){
        // Text and gradient colour come from the template subscription
        const tv=this._tmplVals[lbl.id];
        if(tv!==undefined&&el.textContent!==tv)el.textContent=tv;
        continue;
      }
      if(lbl.text!==undefined&&!lbl.entity){ // a fixed text (7.0.2 — the key was in the reference and the studio's form, and did nothing)
        const _tx=(lbl.prefix||'')+String(lbl.text)+(lbl.suffix&&lbl.suffix!=='auto'?lbl.suffix:'');
        if(el.textContent!==_tx)el.textContent=_tx;
        if(lbl.color)setSt(el,'color',Array.isArray(lbl.color)?resolveVal(lbl.color,s,'white'):lbl.color);
        continue;
      }
      const ent=s[lbl.entity];
      if(!ent){if(lbl.entity&&el.textContent!=='—')el.textContent='—';continue;} // entity gone / renamed: not the last value (7.0.0-beta.4)
      const rawVal=lbl.attribute!==undefined?ent.attributes[lbl.attribute]:ent.state;
      if(lbl.format==='relative'){
        const _rt=(lbl.prefix||'')+relTime(rawVal,this._hass.locale?.language)+(lbl.suffix&&lbl.suffix!=='auto'?lbl.suffix:'');
        if(el.textContent!==_rt)el.textContent=_rt;
        continue;
      }
      const text=rocFmtState(this._hass,ent,lbl); // v6.16.0 shared formatter (see rocFmtState)
      if(el.textContent!==text)el.textContent=text;
      if(lbl.color_gradient){const _lv=rocNumVal(rawVal);if(!isNaN(_lv))setSt(el,'color',lerpColorGradient(this._sortedLblGrads[lbl.id]||lbl.color_gradient,_lv,!!this._sortedLblGrads[lbl.id]));}else if(lbl.color)setSt(el,'color',Array.isArray(lbl.color)?resolveVal(lbl.color,s,'white'):lbl.color);
    }
    const _allGaugesUp=[...(c.gauges||[]),...(this._blindGaugeCfgs||[])];
    for(const g of _allGaugesUp){
      const el=this._gaugeEls[g.id];if(!el)continue;
      const gShow=!g.group||(this._groupState[g.group]??true);
      this._setGrpVis(el,gShow);
      if(!gShow)continue;
      const gShow2=g.visible_template!==undefined?(this._tmplVis['g:'+g.id]??true):rocVisOk(g,s);
      this._setVis(el,gShow2,'',g.fade,g.slide);
      if(g.animation&&g.animation!=='none'){const _gActive=g.alert_conditions?evalCond(g.alert_conditions,s):true;if(_gActive){if(g.animation_color)el.style.setProperty('--roc-ac',g.animation_color);else el.style.removeProperty('--roc-ac');el.style.animation=g.animation==='blink'?'roc-border-blink 1s step-end infinite':'roc-border-pulse 2s ease-in-out infinite';}else{el.style.animation='';el.style.removeProperty('--roc-ac');}}else if(el.style.animation){el.style.animation='';el.style.removeProperty('--roc-ac');}
      const ent=s[g.entity];if(!ent)continue;
      let val=parseFloat(g.attribute!==undefined?ent.attributes[g.attribute]:ent.state);
      const mn=g.min??0,mx=g.max??100;
      // a blind on a cover without a position: closed → fully covered, open → open (7.0.0-beta.4)
      if(isNaN(val)&&g._cover){if(ent.state==='closed')val=mx;else if(ent.state==='open')val=mn;}
      if(isNaN(val)){if(el.dataset.rocNa!=='1')el.dataset.rocNa='1';continue;} // unavailable: greyed (CSS), not a stale live value
      if(el.dataset.rocNa)el.dataset.rocNa='';
      // rawPct = normalized position with NO top_offset applied. Always 0=open /
      // 1=closed regardless of the blind's own raw motor direction. Kept around
      // because day_night's phase must be driven by the real travel, not by the
      // reserve-corrected coverage (see rocDayNightShift).
      const rawPct=Math.max(0,Math.min(1,(val-mn)/(mx-mn)));
      // top_offset corrects the visual fill only, AFTER min/max normalization —
      // pct here is always 0=open/1=closed regardless of the blind's own raw
      // motor direction (see rocApplyTopOffset). Closed (pct=1) is left exactly
      // as-is; only the open end (pct=0) gets floored to the residual coverage.
      let pct=rawPct;
      if(g.top_offset)pct=rocApplyTopOffset(rawPct*100,g.top_offset)/100;
      const fill=this._gaugeFills[g.id];
      if(fill){if(g._dayNight){const _nDN=g._slat_count||6;const _perDN=el.offsetHeight/_nDN;if(_perDN>0){const _swDN=_perDN/2;const _scDN=g._slat_color;const _gradDN='repeating-linear-gradient(to bottom,'+_scDN+' 0px,'+_scDN+' '+_swDN+'px,transparent '+_swDN+'px,transparent '+_perDN+'px)';const _offDN=g.shift_legacy?(pct>=1?(_perDN/2):pct*_nDN*(_perDN/2)):rocDayNightShift(rawPct,g.shift_start,(g.shift_turns!==undefined?g.shift_turns:_nDN/2),g.shift_snap!==false)*_perDN;fill.style.height=(Math.round(pct*1000)/10)+'%';fill.style.backgroundImage=_gradDN+','+_gradDN;fill.style.backgroundPositionY=(-_offDN)+'px,0px';fill.style.backgroundRepeat='repeat';fill.style.backgroundSize='100% '+_perDN+'px';fill.style.backgroundColor='transparent';}}
      else if((g.orientation||'vertical')==='radial'){
        const meta=this._radialMeta[g.id];
        if(meta){
          const dash=(pct*meta.arcLen).toFixed(2)+' '+meta.circ.toFixed(2);
          if(fill.getAttribute('stroke-dasharray')!==dash)fill.setAttribute('stroke-dasharray',dash);
          let _rc=null;
          if(g.color_gradient)_rc=lerpColorGradient(this._sortedGrads[g.id]||g.color_gradient,val,!!this._sortedGrads[g.id]);
          else if(g.color)_rc=Array.isArray(g.color)?resolveVal(g.color,s,'white'):g.color;
          if(_rc&&fill.getAttribute('stroke')!==_rc)fill.setAttribute('stroke',_rc);
        }
      }
      else{const _go=g.orientation||'vertical';const _pv=(Math.round(pct*1000)/10)+'%';if(_go==='horizontal'||_go==='right')setSt(fill,'width',_pv);else setSt(fill,'height',_pv);if(g.color_gradient)setSt(fill,'background',lerpColorGradient(this._sortedGrads[g.id]||g.color_gradient,val,!!this._sortedGrads[g.id]));else if(g.color)setSt(fill,'background',Array.isArray(g.color)?resolveVal(g.color,s,'white'):g.color);}}
    }
    // Light-controls lux ring — cheap: one HSL computation, applied only on change
    if(this._lcEls&&this._lcEls.length&&this._lcCfg){
      const _col=lcBorderColor(s[this._lcCfg.lux_sensor]?.state,this._lcCfg);
      if(_col!==this._lcPrevCol){
        this._lcPrevCol=_col;
        for(const o of this._lcEls){if(o.styleEl)try{o.styleEl.textContent=lcSliderCss(o.bgOff,_col);}catch(_){}}
      }
    }
    // Light-controls on/off toggle pills — reflect entity state + share lux ring
    if(this._lcToggles&&this._lcToggles.length){
      const _tcol=this._lcCfg?lcBorderColor(s[this._lcCfg.lux_sensor]?.state,this._lcCfg):'var(--primary-color)';
      for(const t of this._lcToggles){
        const stt=s[t.entity];
        const on=!!stt&&stt.state!=='off'&&stt.state!=='unavailable'&&stt.state!=='unknown';
        const bg=on?_tcol:t.bgOff;
        if(t._bg!==bg){t._bg=bg;try{t.el.style.background=bg;}catch(_){}}
        if(t._brc!==_tcol){t._brc=_tcol;try{t.el.style.borderColor=_tcol;}catch(_){}}
        if(t._on!==on){t._on=on;try{t.el.style.color=on?'#fff':'var(--secondary-text-color)';}catch(_){}if(t.icon)try{t.icon.setAttribute('icon',on?'mdi:power':'mdi:power-off');}catch(_){}}
      }
    }
    // Native light pills (v6.17.0) — fill = brightness in the light's colour,
    // lux ring on the border, HA-formatted value when off.
    if(this._lcPills&&this._lcPills.length){
      const _pcol=(this._lcCfg&&this._lcCfg.lux_sensor)?lcBorderColor(s[this._lcCfg.lux_sensor]?.state,this._lcCfg):'var(--roc-border-c)';
      const _now=Date.now();
      for(const p of this._lcPills){
        const st=s[p.entity];
        setSt(p.el,'borderColor',_pcol);
        if(p.userUntil>_now||p.el.classList.contains('dragging'))continue;
        const unavail=!st||st.state==='unavailable'||st.state==='unknown';
        const on=!unavail&&st.state!=='off';
        const pct=lcIsDimmable(st)?lcPillPct(st):(on?100:0);
        const rgb=lcLightRgb(st);
        p.el.classList.toggle('on',on);
        p.el.classList.toggle('unavailable',unavail);
        p.el.style.setProperty('--lcp-col',lcFillCss(rgb));
        p.el.style.setProperty('--lcp-solid','rgb('+rgb.join(',')+')');
        if(p.fill)setSt(p.fill,'width',pct+'%');
        const txt=unavail?'—':(on&&lcIsDimmable(st)?pct+' %':rocFmtState(this._hass,st,{}));
        if(p.val&&p.val.textContent!==txt)p.val.textContent=txt;
        if(p.icon&&!p.cfg.icon){
          const dom=String(p.entity).split('.')[0];
          const ic=dom==='light'?(on?'mdi:lightbulb':'mdi:lightbulb-outline'):(on?'mdi:power':'mdi:power-off');
          if(p.icon.getAttribute('icon')!==ic)p.icon.setAttribute('icon',ic);
        }
      }
    }
    // Cover controls (roleta) — reflect live position + motion state
    if(this._ccEls&&this._ccCfgs&&this._ccCfgs.length){
      for(const cc of this._ccCfgs){
        const rec=this._ccEls[cc.id];if(!rec)continue;
        const ent=s[cc.entity];
        if(!ent){ // entity gone / renamed: no stale position (7.0.2, like labels and nav chips) — only once it had one
          if(rec._seen){
            if(rec.pct&&rec.pct.textContent!=='—')rec.pct.textContent='—';
            for(const pb of rec.presets)pb.classList.remove('active');
            if(rec.stop)rec.stop.classList.remove('moving');
          }
          continue;
        }
        rec._seen=true;
        const attrs=ent.attributes||{};
        const hasPosAttr=attrs.current_position!=null;
        const pos=hasPosAttr?Math.max(0,Math.min(100,Math.round(attrs.current_position))):null;
        const st=ent.state,moving=(st==='opening'||st==='closing');
        if(rec.rail)setSt(rec.rail,'display',(hasPosAttr&&cc.slider)?'':'none');
        const held=rec._userHold&&(Date.now()-rec._userHold<1200);
        if(pos!=null&&!held){
          if(rec.fill){if(rec.horiz)rec.fill.style.width=pos+'%';else rec.fill.style.height=pos+'%';}
          if(rec.thumb){if(rec.horiz)rec.thumb.style.left=pos+'%';else rec.thumb.style.bottom=pos+'%';}
          if(rec.pct){if(rec.pct.textContent!==pos+' %')rec.pct.textContent=pos+' %';setSt(rec.pct,'display','');}
          for(const pb of rec.presets)pb.classList.toggle('active',parseInt(pb.dataset.pos,10)===pos);
        }else if(pos==null&&rec.pct){rec.pct.textContent='';setSt(rec.pct,'display','none');}
        if(rec.stop)rec.stop.classList.toggle('moving',moving);
      }
    }
    this._updateNav();
    if(this._relevantEntities){
      for(const id of this._relevantEntities)this._prevStates[id]=s[id]?.state;
      if(this._relevantAttrSources)for(const a of this._relevantAttrSources)this._prevStates[a.entity+'.'+a.attr]=s[a.entity]?.attributes[a.attr];
    }
  }

  // Nav thumbnails — live filters + sensor chips. Callable standalone (via
  // _schedule(true)) for state changes that only affect other rooms' thumbs.
  // nav.live: 'composite' → thumbs stack the room's ACTIVE overlay images over
  // the base image (mini-room view: same lights/filters as the big card).
  // Binary approximation: overlay shows when its opacity resolves > 0;
  // grouped (pop-up panel) overlays and visible_template overlays are skipped.
  _updateNav(){
    if(!this._hass||!this._rendered||this._rocErr)return;
    const s=this._hass.states,cAll=this._config;
    if(Array.isArray(cAll.rooms)&&cAll.rooms.length){
      const _navLiveVal=cAll.nav&&cAll.nav.live;
      const _live=_navLiveVal==='composite'; // composite draws its own base+overlay stack on tEl, filtered here
      const _liveReal=_navLiveVal==='full'||_navLiveVal==='custom'; // real mounted mini instances — they
      // apply their own brightness_model/filter_conditions internally (same code path as the main card);
      // a CSS filter set on the WRAPPER (tEl) would stack on top of the mini's own already-correct
      // per-layer filter, double-exposing/double-dimming it. So the wrapper must stay filter-free here.
      const _mode=_live?'composite':(_liveReal?_navLiveVal:'');
      for(let ri=0;ri<cAll.rooms.length;ri++){
        const tEl=this._navThumbEls[ri];if(!tEl)continue;
        if(cAll.rooms[ri]&&(cAll.rooms[ri].overview||(cAll.rooms[ri].floorplan&&!cAll.rooms[ri].base_image)))continue; // icon thumbnail, nothing to paint
        this._paintThumb(tEl,cAll.rooms[ri],ri,_mode);
      }
      rocNsPaint(this);
      for(const t of(this._ovThumbs||[]))this._paintThumb(t.el,cAll.rooms[t.ri],t.ri,t.mode);
      for(const ch of this._navChipEls){
        const ent=s[ch.entity];
        // entity gone: not its last value (7.0.2, like labels). Only a chip that HAD a value — a
        // `{room}` chip of a room without that sensor stays empty, as it always was.
        if(!ent){if(ch.seen&&ch.el.textContent!=='—'){ch.el.textContent='—';setSt(ch.el,'color','var(--roc-text-2-c)');}continue;}
        ch.seen=true;
        const nv=rocNumVal(ent.state);
        const txt=rocFmtState(this._hass,ent,ch.cfg); // v6.16.0 shared formatter
        if(ch.el.textContent!==txt)ch.el.textContent=txt;
        // Out-of-range colour only for a real number; "—" (unavailable) falls
        // back to the muted token colour instead of keeping the last stop.
        if(ch.cfg.color_gradient&&!isNaN(nv))setSt(ch.el,'color',lerpColorGradient(ch.cfg.color_gradient,nv));
        else if(ch.cfg.color)setSt(ch.el,'color',ch.cfg.color);
        else setSt(ch.el,'color',isNaN(nv)&&txt==='—'?'var(--roc-text-2-c)':'');
      }
    }
    if(this._navEntities)for(const id of this._navEntities)this._prevStates[id]=s[id]?.state;
    if(this._navAttrSources)for(const a of this._navAttrSources)this._prevStates[a.entity+'.'+a.attr]=s[a.entity]?.attributes[a.attr];
  }

  _ovImg(ov){
    if(ov.image)return ov.image;
    if(ov.state_images?.length){
      for(const m of ov.state_images){
        if(!('entity'in m))continue;
        const st=this._hass.states[m.entity];if(!st)continue;
        // v6.11.4: `attribute` matches an attribute's value instead of the
        // entity's own state -- e.g. a media_player's app_id, which has no
        // dedicated state of its own to key off.
        const val=m.attribute?st.attributes?.[m.attribute]:st.state;
        if(val!=null&&rocStEq(m.state,String(val)))return m.image; // 7.0.2: `state: 3` (a number) or an unquoted on / off never matched
      }
      const d=ov.state_images.find(m=>!('entity'in m));if(d)return d.image;
    }
    return'';
  }

  _resolveAct(a){
    return rocActNow(this._config,a,(this._hass&&this._hass.states)||{}); // 8.5.0: shared actions, conditions inside conditions
  }

  _exec(tapAction,event,defEntity){
    if(!tapAction)return;
    if(event){event.stopPropagation();event.preventDefault();}
    let a=this._resolveAct(tapAction);
    if(!a||a.action==='none')return;
    // toggle / more-info without an entity: the element's own (HA's convention); `entity_id` too
    if((a.action==='toggle'||a.action==='more-info')&&!a.entity){const _e=a.entity_id||defEntity;if(_e)a=Object.assign({},a,{entity:Array.isArray(_e)?_e[0]:_e});}
    // Swallow taps generated by a room swipe (zones fire on touchend, which the
    // wrap-level click suppressor cannot catch)
    if(this._roomDragActive||(this._lastRoomDragEnd&&Date.now()-this._lastRoomDragEnd<400))return;
    if(a.confirmation){
      const _ct=typeof a.confirmation==='object'?(a.confirmation.text||'Are you sure?'):'Are you sure?';
      // the card's own dialog (7.0.0-beta.4): window.confirm is blocked in kiosk browsers and
      // some WebViews, where the action then never ran
      const self=this;this._confirm(_ct).then(function(ok){if(ok)self._execAct(a);});
      return;
    }
    this._execAct(a);
  }
  _confirm(text){
    const self=this;
    return new Promise(function(res){
      const host=self.shadowRoot&&self.shadowRoot.querySelector('ha-card'); // the whole card (an overview / floor plan page hides .wrap)
      if(!host){res(window.confirm(text));return;}
      if(self._confirmDone)self._confirmDone(false); // one question at a time
      const _pos=host.style.position,_set=getComputedStyle(host).position==='static';if(_set)host.style.position='relative'; // only while the dialog is open
      const ov=document.createElement('div');
      ov.className='roc-confirm';ov.setAttribute('role','alertdialog');ov.setAttribute('aria-modal','true');
      ov.style.cssText='position:absolute;inset:0;z-index:1200;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);';
      ov.innerHTML='<div style="max-width:min(360px,90%);background:var(--card-background-color,#1c1f24);color:var(--primary-text-color,#eee);border-radius:12px;padding:16px 18px;box-shadow:0 8px 28px rgba(0,0,0,.5);font:14px/1.45 var(--paper-font-body1_-_font-family,sans-serif);">'
        +'<div data-t style="margin-bottom:14px;"></div><div style="display:flex;justify-content:flex-end;gap:8px;">'
        +'<button type="button" data-no style="background:none;border:1px solid var(--divider-color,#555);color:inherit;border-radius:8px;padding:6px 14px;cursor:pointer;">Cancel</button>'
        +'<button type="button" data-yes style="background:var(--primary-color,#03a9f4);border:0;color:var(--text-primary-color,#fff);border-radius:8px;padding:6px 14px;cursor:pointer;">OK</button></div></div>';
      ov.querySelector('[data-t]').textContent=text;
      let closed=false;
      const done=function(v,e){
        if(closed)return;closed=true;
        if(e){e.stopPropagation();e.preventDefault();}
        document.removeEventListener('keydown',key,true);
        if(self._confirmDone===done)self._confirmDone=null;
        ov.remove();if(_set)host.style.position=_pos;res(v);
      };
      // The key handler sits on the document, so it must never outlive the dialog (7.0.1: after a
      // re-render or once the card had left the page, the next Enter anywhere ran the action). A
      // dialog that is gone cancels; Enter counts only inside the dialog, and on Cancel it cancels.
      const key=function(e){
        if(!ov.isConnected){done(false);return;}
        if(e.key==='Escape'){done(false,e);return;}
        if(e.key!=='Enter')return;
        const p=e.composedPath?e.composedPath():[e.target];
        if(p.indexOf(ov)<0)return;
        done(!(p[0]&&p[0].hasAttribute&&p[0].hasAttribute('data-no')),e);
      };
      self._confirmDone=done;
      ['pointerdown','mousedown','touchstart','touchend','click'].forEach(function(t){ov.addEventListener(t,function(e){e.stopPropagation();},{passive:t!=='click'});});
      ov.querySelector('[data-no]').addEventListener('click',function(e){done(false,e);});
      ov.querySelector('[data-yes]').addEventListener('click',function(e){done(true,e);});
      ov.addEventListener('click',function(e){if(e.target===ov)done(false,e);});
      document.addEventListener('keydown',key,true);
      host.appendChild(ov);
      try{ov.querySelector('[data-yes]').focus();}catch(_){}
    });
  }
  _execAct(a){
    if(this._config.haptic!==false)try{window.dispatchEvent(new CustomEvent('haptic',{detail:'light'}));}catch(_){}
    switch(a.action){
      case'navigate':{const p=a.navigation_path||a.path;if(p){const rep=!!a.navigation_replace;if(rep)history.replaceState(rocNavState(true),'',p);else history.pushState(rocNavState(false),'',p);const _lc=new Event('location-changed',{bubbles:true,composed:true});_lc.detail={replace:rep};window.dispatchEvent(_lc);window.dispatchEvent(new PopStateEvent('popstate'));}}break;
      case'url':{const u=a.url_path||a.url;if(u)window.open(u,a.new_tab===false?'_self':'_blank');}break;
      case'more-info':if(a.entity)this.dispatchEvent(new CustomEvent('hass-more-info',{bubbles:true,composed:true,detail:{entityId:a.entity}}));break;
      case'perform-action':
      case'call-service':{
        const svc=a.perform_action||a.service;
        if(svc){const d=svc.indexOf('.');const pr=this._hass.callService(svc.slice(0,d),svc.slice(d+1),a.data??a.service_data??{},a.target);if(pr&&typeof pr.catch==='function')pr.catch(function(e){console.warn('[room-overlay-card] '+svc+' failed:',(e&&e.message)||e);});}
      }break;
      case'browser-mod-popup':{const _bmData={title:a.title??'',size:a.size??'normal',content:a.content??{}};const _bmId=window.browser_mod?.browserID||window.browser_mod?.browser_id;if(_bmId)_bmData.browser_id=_bmId;const _bp=this._hass.callService('browser_mod','popup',_bmData);if(_bp&&typeof _bp.catch==='function')_bp.catch(function(e){console.warn('[room-overlay-card] browser_mod.popup failed:',(e&&e.message)||e);});}break;
      case'toggle':if(a.entity){const _tp=this._hass.callService('homeassistant','toggle',{entity_id:a.entity});if(_tp&&typeof _tp.catch==='function')_tp.catch(function(e){console.warn('[room-overlay-card] toggle '+a.entity+' failed:',(e&&e.message)||e);});}break;
      case'switch-room':{
        const ri=roomMatch(this._config,a.room);
        if(ri>=0)this._switchRoom(ri,ri>this._roomIdx?1:-1,true);
      }break;
      case'next-room':
        if(Array.isArray(this._config.rooms)&&this._config.rooms.length)
          this._switchRoom(rocStep(this._config,this._roomIdx,1,this._profile),1,true);
        break;
      case'prev-room':
        if(Array.isArray(this._config.rooms)&&this._config.rooms.length)
          this._switchRoom(rocStep(this._config,this._roomIdx,-1,this._profile),-1,true);
        break;
      case'follow-room':this._followNow();break;
      case'open-section':if(a.section===ROC_NS&&this._sectionOpen===ROC_NS)this._closeSection();else if(a.section)this._openSection(a.section);break; // 8.6.1: the tile in the strip closes its panel again
      case'heating':rocHeatOpen(this,a.entity||a.entity_id,a.view);break; // 7.2.0: the heating controller; 7.5.0: view simple | controller | check | log
      case'fp-lens':rocFpLensTap(this,a.lens);break; // 7.3.0: a lens button in the floor plan's dock
      case'lights':if(a.view==='house')rocXpOpen(this,'lights');else rocLcOpen(this,a);break; // 7.4.0: the light controller; 7.9.0: view house → every room's lights
      case'cleaning':rocXpOpen(this,'cleaning');break; // 7.9.0: the cleaning panel (vacuums, mode, queue, AnyVac's plan) from anywhere
      case'clean-now':case'clean-queue':rocCleanExec(this,a);break; // 7.8.0: the floor plan's cleaning (AnyVac or HA areas)
      // Standard Lovelace hook (browser_mod 2 popups, custom actions): HA's own
      // cards dispatch the whole action config as an `ll-custom` event.
      case'fire-dom-event':this.dispatchEvent(new CustomEvent('ll-custom',{bubbles:true,composed:true,detail:a}));break;
      case'close-section':this._closeSection();break;
      case'toggle-group':
      case'show-group':
      case'hide-group':
        if(a.group){
          // ??true: an undeclared group is visible by default in _update() too,
          // so its first toggle must hide it (it used to need two taps).
          const _newVis=a.action==='toggle-group'?!(this._groupState[a.group]??true):a.action==='show-group';
          this._groupState[a.group]=_newVis;
          if(_newVis){
            // groups is a ROOM_KEYS key — read the active room's merged list, not the top-level one
            const _grps=(this._roomCfg||this._config).groups||[];
            const _gc=_grps.find(g=>g.id===a.group)?.grouping_code;
            if(_gc!==undefined)for(const _og of _grps)if(_og.id!==a.group&&_og.grouping_code===_gc)this._groupState[_og.id]=false;
          }
          this._update();
        }
        break;
    }
  }
  // NOTE (v5.9.14): handles that connectedCallback needs in order to REVIVE a
  // hook are deliberately NOT nulled here — only detached. HA moves the card
  // element on every dashboard edit-mode toggle, which runs this callback and
  // then connectedCallback. The old code nulled _io/_hlHandler/_orientHandler
  // and then revived them with `if(this._x)…`, which is dead code once they're
  // null — so after one edit toggle the card had no IntersectionObserver, no
  // roc-highlight listener, no relative-time ticker and no parallax tilt. Worst
  // case: the card was off-screen at move time, _visible stayed false, and
  // `set hass` bailed forever → frozen card until a page reload. Observers that
  // _wireLayoutObservers() recreates wholesale (_ro/_wrapRo/_bodyRo/_scRo/
  // _pvMo/_barMo) are still nulled — that path builds them from scratch.
  disconnectedCallback(){
    // Kept (not nulled) — revived on reconnect, same as _hlHandler/_orientHandler
    // below. Nulling here was the bug: HA's edit-mode toggle disconnects and
    // reconnects the element without a full re-render in between, and
    // connectedCallback never recreated these, so Escape / arrow-nudge died
    // the first time the card was moved while a panel was open or an element
    // was selected in Edit mode.
    if(this._confirmDone)this._confirmDone(false); // a confirmation is cancelled when the card leaves the page
    if(this._tmKeyHandler)document.removeEventListener('keydown',this._tmKeyHandler);
    if(this._secKeyHandler)document.removeEventListener('keydown',this._secKeyHandler);
    rocIdleStop(this);rocHereStop(this);rocScStop(this); // 8.5.0, 8.7.0, 8.8.0; the reconnect starts them again
    if(this._hgT){clearTimeout(this._hgT);this._hgT=null;} // 8.3.0: the heater guard; the next update starts it again
    if(this._heat)rocHcClose(this);
    if(this._hp)rocHpClose(this);
    if(this._lc)rocLcClose(this);if(this._xp)rocXpClose(this);
    if(this._hs)rocHsClose(this);if(this._ad)rocAdClose(this);
    if(this._hlHandler)window.removeEventListener('roc-highlight',this._hlHandler); // kept — revived on reconnect
    if(this._camTimer){clearInterval(this._camTimer);this._camTimer=null;}
    if(this._relTimer){clearInterval(this._relTimer);this._relTimer=null;} // _relNeeded drives the restart
    if(this._orientHandler)window.removeEventListener('deviceorientation',this._orientHandler); // kept — revived on reconnect
    if(this._hashHandler)window.removeEventListener('hashchange',this._hashHandler);
    this._teardownTemplates();
    if(this._ro){this._ro.disconnect();this._ro=null;}
    if(this._wrapRo){this._wrapRo.disconnect();this._wrapRo=null;}
    if(this._bodyRo){this._bodyRo.disconnect();this._bodyRo=null;}
    if(this._scRo){this._scRo.disconnect();this._scRo=null;}
    this._scrollEl=null;
    clearTimeout(this._rootHT1);
    if(this._io)this._io.disconnect(); // kept — re-observed on reconnect
    if(this._winHandler){window.removeEventListener('resize',this._winHandler);this._winHandler=null;}
    if(this._locHandler){window.removeEventListener('location-changed',this._locHandler);window.removeEventListener('popstate',this._locHandler);this._locHandler=null;}
    if(this._barMo){this._barMo.disconnect();this._barMo=null;}
    if(this._pvMo){this._pvMo.disconnect();this._pvMo=null;}
    if(this._navMiniRo){this._navMiniRo.disconnect();this._navMiniRo=null;}
  }

  connectedCallback(){
    // Re-attach observers & subscriptions after the element is MOVED back into
    // the DOM. HA does this move on every dashboard edit-mode toggle (the card
    // gets wrapped into / unwrapped from hui-card-options), and
    // disconnectedCallback nulls all observers — so everything must be
    // RECREATED here, not conditionally `.observe()`d on nulled handles (the
    // old bug: a card that went through an edit toggle had no layout triggers
    // left and stayed mis-sized until the next state update or swipe).
    if(this._rendered&&this._config&&!this._rocErr){
      rocIdleSync(this);rocHereWatch(this);rocHereOpen(this);
      this._wireVisibility();
      this._wireLayoutObservers();
      this._wireRelTimer();
      this._startCamera();
      if(!this._tmplUnsubs.length)this._setupTemplates();
      // addEventListener dedupes identical (type, listener) pairs, so re-adding
      // a handler that was never detached is a no-op — safe unconditionally.
      if(this._hlHandler)window.addEventListener('roc-highlight',this._hlHandler);
      if(this._orientHandler)window.addEventListener('deviceorientation',this._orientHandler);
      if(this._hashHandler)window.addEventListener('hashchange',this._hashHandler);
      if(this._tmKeyHandler)document.addEventListener('keydown',this._tmKeyHandler);
      if(this._secKeyHandler)document.addEventListener('keydown',this._secKeyHandler);
      // Re-pin now and once more after HA's current task finishes
      // (setTimeout(0), NOT rAF — rAF never fires in background tabs or
      // during HA view transitions); _watchEditBar and the panel-view
      // MutationObserver cover anything that mounts even later.
      const self=this;
      try{this._layoutRootHeight();this._watchEditBar();}catch(_){}
      if(this._haEdit)this._syncStudioChip(); // wrapped into / out of HA's edit chrome
      setTimeout(function(){
        if(!self._rendered||!self.isConnected)return;
        if(self._haEdit)self._syncStudioChip();
        self._requestPin('reconnect-settle');
        self._watchEditBar();
      },0);
    }
  }
}

customElements.define('room-overlay-card',RoomOverlayCard);



// ----- YAML (v6.22.0): vendored js-yaml ------------------------------------
// The editor's YAML boxes used a hand-rolled subset parser that silently got
// real YAML wrong: a multi-line string it had dumped itself parsed back to
// null, block scalars (| / >) became null, and `action: toggle # note` became
// the action "toggle # note". It is replaced by js-yaml — the same library
// Home Assistant's own frontend uses for its YAML editor — embedded here so
// the card stays a single file with no runtime dependency.
//
// js-yaml 4.3.2 — https://github.com/nodeca/js-yaml
// (The MIT License) Copyright (C) 2011-2015 by Vitaly Puzrin
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions: The above copyright
// notice and this permission notice shall be included in all copies or
// substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS",
// WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
// THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
// NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE
// FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
// TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR
// THE USE OR OTHER DEALINGS IN THE SOFTWARE.
//
// Wrapped so its UMD header takes the CommonJS branch: nothing is added to
// window and an AMD loader on the page can't capture it.
const rocJsYaml=(function(){var module={exports:{}},exports=module.exports,define;
!function(e,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports):"function"==typeof define&&define.amd?define(["exports"],t):t((e="undefined"!=typeof globalThis?globalThis:e||self).jsyaml={})}(this,function(e){"use strict";function t(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}var n,r,i,o,a,l,u,c,s,p,f,d,h,m,g,y,v,b,A,k,w,x,C,S,I,T,O,j,M,F,E,N,L,_,D,U,q,Y,K,R,H,P,B,W,$={},G={},Z={};function V(){if(n)return Z;function e(t){return(e="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(t)}function t(e){return null==e}return n=1,Z.isNothing=t,Z.isObject=function(t){return"object"===e(t)&&null!==t},Z.toArray=function(e){return Array.isArray(e)?e:t(e)?[]:[e]},Z.repeat=function(e,t){for(var n="",r=0;r<t;r+=1)n+=e;return n},Z.isNegativeZero=function(e){return 0===e&&Number.NEGATIVE_INFINITY===1/e},Z.extend=function(e,t){if(t)for(var n=Object.keys(t),r=0,i=n.length;r<i;r+=1){var o=n[r];e[o]=t[o]}return e},Z}function J(){if(i)return r;function e(e,t){var n="",r=e.reason||"(unknown reason)";return e.mark?(e.mark.name&&(n+='in "'+e.mark.name+'" '),n+="("+(e.mark.line+1)+":"+(e.mark.column+1)+")",!t&&e.mark.snippet&&(n+="\n\n"+e.mark.snippet),r+" "+n):r}function t(t,n){Error.call(this),this.name="YAMLException",this.reason=t,this.mark=n,this.message=e(this,!1),Error.captureStackTrace?Error.captureStackTrace(this,this.constructor):this.stack=(new Error).stack||""}return i=1,t.prototype=Object.create(Error.prototype),t.prototype.constructor=t,t.prototype.toString=function(t){return this.name+": "+e(this,t)},r=t}function z(){if(u)return l;u=1;var e=J(),t=["kind","multi","resolve","construct","instanceOf","predicate","represent","representName","defaultStyle","styleAliases"],n=["scalar","sequence","mapping"];return l=function(r,i){var o,a;if(i=i||{},Object.keys(i).forEach(function(n){if(-1===t.indexOf(n))throw new e('Unknown option "'+n+'" is met in definition of "'+r+'" YAML type.')}),this.options=i,this.tag=r,this.kind=i.kind||null,this.resolve=i.resolve||function(){return!0},this.construct=i.construct||function(e){return e},this.instanceOf=i.instanceOf||null,this.predicate=i.predicate||null,this.represent=i.represent||null,this.representName=i.representName||null,this.defaultStyle=i.defaultStyle||null,this.multi=i.multi||!1,this.styleAliases=(o=i.styleAliases||null,a={},null!==o&&Object.keys(o).forEach(function(e){o[e].forEach(function(t){a[String(t)]=e})}),a),-1===n.indexOf(this.kind))throw new e('Unknown kind "'+this.kind+'" is specified for "'+r+'" YAML type.')}}function Q(){if(s)return c;s=1;var e=J(),t=z();function n(e,t){var n=[];return e[t].forEach(function(e){var t=n.length;n.forEach(function(n,r){n.tag===e.tag&&n.kind===e.kind&&n.multi===e.multi&&(t=r)}),n[t]=e}),n}function r(e){return this.extend(e)}return r.prototype.extend=function(i){var o=[],a=[];if(i instanceof t)a.push(i);else if(Array.isArray(i))a=a.concat(i);else{if(!i||!Array.isArray(i.implicit)&&!Array.isArray(i.explicit))throw new e("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");i.implicit&&(o=o.concat(i.implicit)),i.explicit&&(a=a.concat(i.explicit))}o.forEach(function(n){if(!(n instanceof t))throw new e("Specified list of YAML types (or a single Type object) contains a non-Type object.");if(n.loadKind&&"scalar"!==n.loadKind)throw new e("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");if(n.multi)throw new e("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.")}),a.forEach(function(n){if(!(n instanceof t))throw new e("Specified list of YAML types (or a single Type object) contains a non-Type object.")});var l=Object.create(r.prototype);return l.implicit=(this.implicit||[]).concat(o),l.explicit=(this.explicit||[]).concat(a),l.compiledImplicit=n(l,"implicit"),l.compiledExplicit=n(l,"explicit"),l.compiledTypeMap=function(){var e={scalar:{},sequence:{},mapping:{},fallback:{},multi:{scalar:[],sequence:[],mapping:[],fallback:[]}};function t(t){t.multi?(e.multi[t.kind].push(t),e.multi.fallback.push(t)):e[t.kind][t.tag]=e.fallback[t.tag]=t}for(var n=0,r=arguments.length;n<r;n+=1)arguments[n].forEach(t);return e}(l.compiledImplicit,l.compiledExplicit),l},c=r}function X(){if(f)return p;f=1;var e=z();return p=new e("tag:yaml.org,2002:str",{kind:"scalar",construct:function(e){return null!==e?e:""}})}function ee(){if(h)return d;h=1;var e=z();return d=new e("tag:yaml.org,2002:seq",{kind:"sequence",construct:function(e){return null!==e?e:[]}})}function te(){if(g)return m;g=1;var e=z();return m=new e("tag:yaml.org,2002:map",{kind:"mapping",construct:function(e){return null!==e?e:{}}})}function ne(){if(v)return y;v=1;var e=Q();return y=new e({explicit:[X(),ee(),te()]})}function re(){if(A)return b;A=1;var e=z();return b=new e("tag:yaml.org,2002:null",{kind:"scalar",resolve:function(e){if(null===e)return!0;var t=e.length;return 1===t&&"~"===e||4===t&&("null"===e||"Null"===e||"NULL"===e)},construct:function(){return null},predicate:function(e){return null===e},represent:{canonical:function(){return"~"},lowercase:function(){return"null"},uppercase:function(){return"NULL"},camelcase:function(){return"Null"},empty:function(){return""}},defaultStyle:"lowercase"})}function ie(){if(w)return k;w=1;var e=z();return k=new e("tag:yaml.org,2002:bool",{kind:"scalar",resolve:function(e){if(null===e)return!1;var t=e.length;return 4===t&&("true"===e||"True"===e||"TRUE"===e)||5===t&&("false"===e||"False"===e||"FALSE"===e)},construct:function(e){return"true"===e||"True"===e||"TRUE"===e},predicate:function(e){return"[object Boolean]"===Object.prototype.toString.call(e)},represent:{lowercase:function(e){return e?"true":"false"},uppercase:function(e){return e?"TRUE":"FALSE"},camelcase:function(e){return e?"True":"False"}},defaultStyle:"lowercase"})}function oe(){if(C)return x;C=1;var e=V(),t=z();function n(e){return e>=48&&e<=57||e>=65&&e<=70||e>=97&&e<=102}function r(e){return e>=48&&e<=55}function i(e){return e>=48&&e<=57}function o(e){var t=e,n=1,r=t[0];if("-"!==r&&"+"!==r||("-"===r&&(n=-1),r=(t=t.slice(1))[0]),"0"===t)return 0;if("0"===r){if("b"===t[1])return n*parseInt(t.slice(2),2);if("x"===t[1])return n*parseInt(t.slice(2),16);if("o"===t[1])return n*parseInt(t.slice(2),8)}return n*parseInt(t,10)}return x=new t("tag:yaml.org,2002:int",{kind:"scalar",resolve:function(e){if(null===e)return!1;var t=e.length,a=0,l=!1;if(!t)return!1;var u=e[a];if("-"!==u&&"+"!==u||(u=e[++a]),"0"===u){if(a+1===t)return!0;if("b"===(u=e[++a])){for(a++;a<t;a++){if("0"!==(u=e[a])&&"1"!==u)return!1;l=!0}return l&&isFinite(o(e))}if("x"===u){for(a++;a<t;a++){if(!n(e.charCodeAt(a)))return!1;l=!0}return l&&isFinite(o(e))}if("o"===u){for(a++;a<t;a++){if(!r(e.charCodeAt(a)))return!1;l=!0}return l&&isFinite(o(e))}}for(;a<t;a++){if(!i(e.charCodeAt(a)))return!1;l=!0}return!!l&&isFinite(o(e))},construct:function(e){return o(e)},predicate:function(t){return"[object Number]"===Object.prototype.toString.call(t)&&t%1==0&&!e.isNegativeZero(t)},represent:{binary:function(e){return e>=0?"0b"+e.toString(2):"-0b"+e.toString(2).slice(1)},octal:function(e){return e>=0?"0o"+e.toString(8):"-0o"+e.toString(8).slice(1)},decimal:function(e){return e.toString(10)},hexadecimal:function(e){return e>=0?"0x"+e.toString(16).toUpperCase():"-0x"+e.toString(16).toUpperCase().slice(1)}},defaultStyle:"decimal",styleAliases:{binary:[2,"bin"],octal:[8,"oct"],decimal:[10,"dec"],hexadecimal:[16,"hex"]}})}function ae(){if(I)return S;I=1;var e=V(),t=z(),n=new RegExp("^(?:[-+]?(?:[0-9]+)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"),r=new RegExp("^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");var i=/^[-+]?[0-9]+e/;return S=new t("tag:yaml.org,2002:float",{kind:"scalar",resolve:function(e){return null!==e&&(!!n.test(e)&&(!!isFinite(parseFloat(e,10))||r.test(e)))},construct:function(e){var t=e.toLowerCase(),n="-"===t[0]?-1:1;return"+-".indexOf(t[0])>=0&&(t=t.slice(1)),".inf"===t?1===n?Number.POSITIVE_INFINITY:Number.NEGATIVE_INFINITY:".nan"===t?NaN:n*parseFloat(t,10)},predicate:function(t){return"[object Number]"===Object.prototype.toString.call(t)&&(t%1!=0||e.isNegativeZero(t))},represent:function(t,n){if(isNaN(t))switch(n){case"lowercase":return".nan";case"uppercase":return".NAN";case"camelcase":return".NaN"}else if(Number.POSITIVE_INFINITY===t)switch(n){case"lowercase":return".inf";case"uppercase":return".INF";case"camelcase":return".Inf"}else if(Number.NEGATIVE_INFINITY===t)switch(n){case"lowercase":return"-.inf";case"uppercase":return"-.INF";case"camelcase":return"-.Inf"}else if(e.isNegativeZero(t))return"-0.0";var r=t.toString(10);return i.test(r)?r.replace("e",".e"):r},defaultStyle:"lowercase"})}function le(){return O?T:(O=1,T=ne().extend({implicit:[re(),ie(),oe(),ae()]}))}function ue(){return M?j:(M=1,j=le())}function ce(){if(E)return F;E=1;var e=z(),t=new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"),n=new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$");return F=new e("tag:yaml.org,2002:timestamp",{kind:"scalar",resolve:function(e){return null!==e&&(null!==t.exec(e)||null!==n.exec(e))},construct:function(e){var r=0,i=null,o=t.exec(e);if(null===o&&(o=n.exec(e)),null===o)throw new Error("Date resolve error");var a=+o[1],l=+o[2]-1,u=+o[3];if(!o[4])return new Date(Date.UTC(a,l,u));var c=+o[4],s=+o[5],p=+o[6];if(o[7]){for(r=o[7].slice(0,3);r.length<3;)r+="0";r=+r}o[9]&&(i=6e4*(60*+o[10]+ +(o[11]||0)),"-"===o[9]&&(i=-i));var f=new Date(Date.UTC(a,l,u,c,s,p,r));return i&&f.setTime(f.getTime()-i),f},instanceOf:Date,represent:function(e){return e.toISOString()}})}function se(){if(L)return N;L=1;var e=z();return N=new e("tag:yaml.org,2002:merge",{kind:"scalar",resolve:function(e){return"<<"===e||null===e}})}function pe(){if(D)return _;D=1;var e=z(),t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=\n\r";return _=new e("tag:yaml.org,2002:binary",{kind:"scalar",resolve:function(e){if(null===e)return!1;for(var n=0,r=e.length,i=t,o=0;o<r;o++){var a=i.indexOf(e.charAt(o));if(!(a>64)){if(a<0)return!1;n+=6}}return n%8==0},construct:function(e){for(var n=e.replace(/[\r\n=]/g,""),r=n.length,i=t,o=0,a=[],l=0;l<r;l++)l%4==0&&l&&(a.push(o>>16&255),a.push(o>>8&255),a.push(255&o)),o=o<<6|i.indexOf(n.charAt(l));var u=r%4*6;return 0===u?(a.push(o>>16&255),a.push(o>>8&255),a.push(255&o)):18===u?(a.push(o>>10&255),a.push(o>>2&255)):12===u&&a.push(o>>4&255),new Uint8Array(a)},predicate:function(e){return"[object Uint8Array]"===Object.prototype.toString.call(e)},represent:function(e){for(var n="",r=0,i=e.length,o=t,a=0;a<i;a++)a%3==0&&a&&(n+=o[r>>18&63],n+=o[r>>12&63],n+=o[r>>6&63],n+=o[63&r]),r=(r<<8)+e[a];var l=i%3;return 0===l?(n+=o[r>>18&63],n+=o[r>>12&63],n+=o[r>>6&63],n+=o[63&r]):2===l?(n+=o[r>>10&63],n+=o[r>>4&63],n+=o[r<<2&63],n+=o[64]):1===l&&(n+=o[r>>2&63],n+=o[r<<4&63],n+=o[64],n+=o[64]),n}})}function fe(){if(q)return U;q=1;var e=z(),t=Object.prototype.hasOwnProperty,n=Object.prototype.toString;return U=new e("tag:yaml.org,2002:omap",{kind:"sequence",resolve:function(e){if(null===e)return!0;for(var r={},i=e,o=0,a=i.length;o<a;o+=1){var l=i[o],u=!1;if("[object Object]"!==n.call(l))return!1;var c=void 0;for(c in l)if(t.call(l,c)){if(u)return!1;u=!0}if(!u)return!1;if(t.call(r,c))return!1;Object.defineProperty(r,c,{value:!0})}return!0},construct:function(e){return null!==e?e:[]}})}function de(){if(K)return Y;K=1;var e=z(),t=Object.prototype.toString;return Y=new e("tag:yaml.org,2002:pairs",{kind:"sequence",resolve:function(e){if(null===e)return!0;for(var n=e,r=new Array(n.length),i=0,o=n.length;i<o;i+=1){var a=n[i];if("[object Object]"!==t.call(a))return!1;var l=Object.keys(a);if(1!==l.length)return!1;r[i]=[l[0],a[l[0]]]}return!0},construct:function(e){if(null===e)return[];for(var t=e,n=new Array(t.length),r=0,i=t.length;r<i;r+=1){var o=t[r],a=Object.keys(o);n[r]=[a[0],o[a[0]]]}return n}})}function he(){if(H)return R;H=1;var e=z(),t=Object.prototype.hasOwnProperty;return R=new e("tag:yaml.org,2002:set",{kind:"mapping",resolve:function(e){if(null===e)return!0;var n=e;for(var r in n)if(t.call(n,r)&&null!==n[r])return!1;return!0},construct:function(e){return null!==e?e:{}}})}function me(){return B?P:(B=1,P=ue().extend({implicit:[ce(),se()],explicit:[pe(),fe(),de(),he()]}))}function ge(){if(W)return G;function e(t){return(e="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(t)}W=1;var t=V(),n=J(),r=function(){if(a)return o;a=1;var e=V();function t(e,t,n,r,i){var o="",a="",l=Math.floor(i/2)-1;return r-t>l&&(t=r-l+(o=" ... ").length),n-r>l&&(n=r+l-(a=" ...").length),{str:o+e.slice(t,n).replace(/\t/g,"→")+a,pos:r-t+o.length}}function n(t,n){return e.repeat(" ",n-t.length)+t}return o=function(r,i){if(i=Object.create(i||null),!r.buffer)return null;i.maxLength||(i.maxLength=79),"number"!=typeof i.indent&&(i.indent=1),"number"!=typeof i.linesBefore&&(i.linesBefore=3),"number"!=typeof i.linesAfter&&(i.linesAfter=2);for(var o,a=/\r?\n|\r|\0/g,l=[0],u=[],c=-1;o=a.exec(r.buffer);)u.push(o.index),l.push(o.index+o[0].length),r.position<=o.index&&c<0&&(c=l.length-2);c<0&&(c=l.length-1);for(var s="",p=Math.min(r.line+i.linesAfter,u.length).toString().length,f=i.maxLength-(i.indent+p+3),d=1;d<=i.linesBefore&&!(c-d<0);d++){var h=t(r.buffer,l[c-d],u[c-d],r.position-(l[c]-l[c-d]),f);s=e.repeat(" ",i.indent)+n((r.line-d+1).toString(),p)+" | "+h.str+"\n"+s}var m=t(r.buffer,l[c],u[c],r.position,f);s+=e.repeat(" ",i.indent)+n((r.line+1).toString(),p)+" | "+m.str+"\n",s+=e.repeat("-",i.indent+p+3+m.pos)+"^\n";for(var g=1;g<=i.linesAfter&&!(c+g>=u.length);g++){var y=t(r.buffer,l[c+g],u[c+g],r.position-(l[c]-l[c+g]),f);s+=e.repeat(" ",i.indent)+n((r.line+g+1).toString(),p)+" | "+y.str+"\n"}return s.replace(/\n$/,"")}}(),i=me(),l=Object.prototype.hasOwnProperty,u=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/,c=/[\x85\u2028\u2029]/,s=/[,\[\]{}]/,p=/^(?:!|!!|![0-9A-Za-z-]+!)$/,f=/^(?:!|[^,\[\]{}])(?:%[0-9a-f]{2}|[0-9a-z\-#;/?:@&=+$,_.!~*'()\[\]])*$/i;function d(e){return Object.prototype.toString.call(e)}function h(e){return 10===e||13===e}function m(e){return 9===e||32===e}function g(e){return 9===e||32===e||10===e||13===e}function y(e){return 44===e||91===e||93===e||123===e||125===e}function v(e){if(e>=48&&e<=57)return e-48;var t=32|e;return t>=97&&t<=102?t-97+10:-1}function b(e){return 120===e?2:117===e?4:85===e?8:0}function A(e){return e>=48&&e<=57?e-48:-1}function k(e){switch(e){case 48:return"\0";case 97:return"";case 98:return"\b";case 116:case 9:return"\t";case 110:return"\n";case 118:return"\v";case 102:return"\f";case 114:return"\r";case 101:return"";case 32:return" ";case 34:return'"';case 47:return"/";case 92:return"\\";case 78:return"";case 95:return" ";case 76:return"\u2028";case 80:return"\u2029";default:return""}}function w(e){return e<=65535?String.fromCharCode(e):String.fromCharCode(55296+(e-65536>>10),56320+(e-65536&1023))}function x(e,t,n){"__proto__"===t?Object.defineProperty(e,t,{configurable:!0,enumerable:!0,writable:!0,value:n}):e[t]=n}for(var C=new Array(256),S=new Array(256),I=0;I<256;I++)C[I]=k(I)?1:0,S[I]=k(I);function T(e,t){this.input=e,this.filename=t.filename||null,this.schema=t.schema||i,this.onWarning=t.onWarning||null,this.legacy=t.legacy||!1,this.json=t.json||!1,this.listener=t.listener||null,this.maxDepth="number"==typeof t.maxDepth?t.maxDepth:100,this.maxTotalMergeKeys="number"==typeof t.maxTotalMergeKeys?t.maxTotalMergeKeys:1e4,this.implicitTypes=this.schema.compiledImplicit,this.typeMap=this.schema.compiledTypeMap,this.length=e.length,this.position=0,this.line=0,this.lineStart=0,this.lineIndent=0,this.depth=0,this.totalMergeKeys=0,this.firstTabInLine=-1,this.documents=[],this.anchorMapTransactions=[]}function O(e,t){var i={name:e.filename,buffer:e.input.slice(0,-1),position:e.position,line:e.line,column:e.position-e.lineStart};return i.snippet=r(i),new n(t,i)}function j(e,t){throw O(e,t)}function M(e,t){e.onWarning&&e.onWarning.call(null,O(e,t))}function F(e,t,n){var r=e.anchorMapTransactions;if(0!==r.length){var i=r[r.length-1];l.call(i,t)||(i[t]={existed:l.call(e.anchorMap,t),value:e.anchorMap[t]})}e.anchorMap[t]=n}function E(e){return{position:e.position,line:e.line,lineStart:e.lineStart,lineIndent:e.lineIndent,firstTabInLine:e.firstTabInLine,tag:e.tag,anchor:e.anchor,kind:e.kind,result:e.result}}function N(e,t){e.position=t.position,e.line=t.line,e.lineStart=t.lineStart,e.lineIndent=t.lineIndent,e.firstTabInLine=t.firstTabInLine,e.tag=t.tag,e.anchor=t.anchor,e.kind=t.kind,e.result=t.result}var L={YAML:function(e,t,n){null!==e.version&&j(e,"duplication of %YAML directive"),1!==n.length&&j(e,"YAML directive accepts exactly one argument");var r=/^([0-9]+)\.([0-9]+)$/.exec(n[0]);null===r&&j(e,"ill-formed argument of the YAML directive");var i=parseInt(r[1],10),o=parseInt(r[2],10);1!==i&&j(e,"unacceptable YAML version of the document"),e.version=n[0],e.checkLineBreaks=o<2,1!==o&&2!==o&&M(e,"unsupported YAML version of the document")},TAG:function(e,t,n){var r;2!==n.length&&j(e,"TAG directive accepts exactly two arguments");var i=n[0];r=n[1],p.test(i)||j(e,"ill-formed tag handle (first argument) of the TAG directive"),l.call(e.tagMap,i)&&j(e,'there is a previously declared suffix for "'+i+'" tag handle'),f.test(r)||j(e,"ill-formed tag prefix (second argument) of the TAG directive");try{r=decodeURIComponent(r)}catch(t){j(e,"tag prefix is malformed: "+r)}e.tagMap[i]=r}};function _(e,t,n,r){if(t<n){var i=e.input.slice(t,n);if(r)for(var o=0,a=i.length;o<a;o+=1){var l=i.charCodeAt(o);9===l||l>=32&&l<=1114111||j(e,"expected valid JSON character")}else u.test(i)&&j(e,"the stream contains non-printable characters");e.result+=i}}function D(e){e.totalMergeKeys++,-1!==e.maxTotalMergeKeys&&e.totalMergeKeys>e.maxTotalMergeKeys&&j(e,"merge keys exceeded maxTotalMergeKeys ("+e.maxTotalMergeKeys+")")}function U(e,n,r,i){t.isObject(r)||j(e,"cannot merge mappings; the provided source object is unacceptable"),D(e);for(var o=Object.keys(r),a=0,u=o.length;a<u;a+=1){var c=o[a];D(e),l.call(n,c)||(x(n,c,r[c]),i[c]=!0)}}function q(t,n,r,i,o,a,u,c,s){if(Array.isArray(o))for(var p=0,f=(o=Array.prototype.slice.call(o)).length;p<f;p+=1)Array.isArray(o[p])&&j(t,"nested arrays are not supported inside keys"),"object"===e(o)&&"[object Object]"===d(o[p])&&(o[p]="[object Object]");if("object"===e(o)&&"[object Object]"===d(o)&&(o="[object Object]"),o=String(o),null===n&&(n={}),"tag:yaml.org,2002:merge"===i)if(Array.isArray(a)){a.length>100&&j(t,"abnormal merge sequence size");for(var h=0,m=a.length;h<m;h+=1)U(t,n,a[h],r)}else U(t,n,a,r);else t.json||l.call(r,o)||!l.call(n,o)||(t.line=u||t.line,t.lineStart=c||t.lineStart,t.position=s||t.position,j(t,"duplicated mapping key")),x(n,o,a),delete r[o];return n}function Y(e){var t=e.input.charCodeAt(e.position);10===t?e.position++:13===t?(e.position++,10===e.input.charCodeAt(e.position)&&e.position++):j(e,"a line break is expected"),e.line+=1,e.lineStart=e.position,e.firstTabInLine=-1}function K(e,t,n){for(var r=0,i=e.input.charCodeAt(e.position);0!==i;){for(;m(i);)9===i&&-1===e.firstTabInLine&&(e.firstTabInLine=e.position),i=e.input.charCodeAt(++e.position);if(t&&35===i)do{i=e.input.charCodeAt(++e.position)}while(10!==i&&13!==i&&0!==i);if(!h(i))break;for(Y(e),i=e.input.charCodeAt(e.position),r++,e.lineIndent=0;32===i;)e.lineIndent++,i=e.input.charCodeAt(++e.position)}return-1!==n&&0!==r&&e.lineIndent<n&&M(e,"deficient indentation"),r}function R(e){var t=e.position,n=e.input.charCodeAt(t);return!(45!==n&&46!==n||n!==e.input.charCodeAt(t+1)||n!==e.input.charCodeAt(t+2)||(t+=3,0!==(n=e.input.charCodeAt(t))&&!g(n)))}function H(e,n){1===n?e.result+=" ":n>1&&(e.result+=t.repeat("\n",n-1))}function P(e,t){var n=e.tag,r=e.anchor,i=[],o=!1;if(-1!==e.firstTabInLine)return!1;null!==e.anchor&&F(e,e.anchor,i);for(var a=e.input.charCodeAt(e.position);0!==a&&(-1!==e.firstTabInLine&&(e.position=e.firstTabInLine,j(e,"tab characters must not be used in indentation")),45===a);){if(!g(e.input.charCodeAt(e.position+1)))break;if(o=!0,e.position++,K(e,!0,-1)&&e.lineIndent<=t)i.push(null),a=e.input.charCodeAt(e.position);else{var l=e.line;if(Q(e,t,3,!1,!0),i.push(e.result),K(e,!0,-1),a=e.input.charCodeAt(e.position),(e.line===l||e.lineIndent>t)&&0!==a)j(e,"bad indentation of a sequence entry");else if(e.lineIndent<t)break}}return!!o&&(e.tag=n,e.anchor=r,e.kind="sequence",e.result=i,!0)}function B(e,t,n){var r,i,o,a,l=e.tag,u=e.anchor,c={},s=Object.create(null),p=null,f=null,d=null,h=!1,y=!1;if(-1!==e.firstTabInLine)return!1;null!==e.anchor&&F(e,e.anchor,c);for(var v=e.input.charCodeAt(e.position);0!==v;){h||-1===e.firstTabInLine||(e.position=e.firstTabInLine,j(e,"tab characters must not be used in indentation"));var b=e.input.charCodeAt(e.position+1),A=e.line;if(63!==v&&58!==v||!g(b)){if(i=e.line,o=e.lineStart,a=e.position,!Q(e,n,2,!1,!0))break;if(e.line===A){for(v=e.input.charCodeAt(e.position);m(v);)v=e.input.charCodeAt(++e.position);if(58===v)g(v=e.input.charCodeAt(++e.position))||j(e,"a whitespace character is expected after the key-value separator within a block mapping"),h&&(q(e,c,s,p,f,null,i,o,a),p=f=d=null),y=!0,h=!1,r=!1,p=e.tag,f=e.result;else{if(!y)return e.tag=l,e.anchor=u,!0;j(e,"can not read an implicit mapping pair; a colon is missed")}}else{if(!y)return e.tag=l,e.anchor=u,!0;j(e,"can not read a block mapping entry; a multiline key may not be an implicit key")}}else 63===v?(h&&(q(e,c,s,p,f,null,i,o,a),p=f=d=null),y=!0,h=!0,r=!0):h?(h=!1,r=!0):j(e,"incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line"),e.position+=1,v=b;if((e.line===A||e.lineIndent>t)&&(h&&(i=e.line,o=e.lineStart,a=e.position),Q(e,t,4,!0,r)&&(h?f=e.result:d=e.result),h||(q(e,c,s,p,f,d,i,o,a),p=f=d=null),K(e,!0,-1),v=e.input.charCodeAt(e.position)),(e.line===A||e.lineIndent>t)&&0!==v)j(e,"bad indentation of a mapping entry");else if(e.lineIndent<t)break}return h&&q(e,c,s,p,f,null,i,o,a),y&&(e.tag=l,e.anchor=u,e.kind="mapping",e.result=c),y}function $(e){var t,n,r=!1,i=!1,o=e.input.charCodeAt(e.position);if(33!==o)return!1;null!==e.tag&&j(e,"duplication of a tag property"),60===(o=e.input.charCodeAt(++e.position))?(r=!0,o=e.input.charCodeAt(++e.position)):33===o?(i=!0,t="!!",o=e.input.charCodeAt(++e.position)):t="!";var a=e.position;if(r){do{o=e.input.charCodeAt(++e.position)}while(0!==o&&62!==o);e.position<e.length?(n=e.input.slice(a,e.position),o=e.input.charCodeAt(++e.position)):j(e,"unexpected end of the stream within a verbatim tag")}else{for(;0!==o&&!g(o);)33===o&&(i?j(e,"tag suffix cannot contain exclamation marks"):(t=e.input.slice(a-1,e.position+1),p.test(t)||j(e,"named tag handle cannot contain such characters"),i=!0,a=e.position+1)),o=e.input.charCodeAt(++e.position);n=e.input.slice(a,e.position),s.test(n)&&j(e,"tag suffix cannot contain flow indicator characters")}n&&!f.test(n)&&j(e,"tag name cannot contain such characters: "+n);try{n=decodeURIComponent(n)}catch(t){j(e,"tag name is malformed: "+n)}return r?e.tag=n:l.call(e.tagMap,t)?e.tag=e.tagMap[t]+n:"!"===t?e.tag="!"+n:"!!"===t?e.tag="tag:yaml.org,2002:"+n:j(e,'undeclared tag handle "'+t+'"'),!0}function Z(e){var t=e.input.charCodeAt(e.position);if(38!==t)return!1;null!==e.anchor&&j(e,"duplication of an anchor property"),t=e.input.charCodeAt(++e.position);for(var n=e.position;0!==t&&!g(t)&&!y(t);)t=e.input.charCodeAt(++e.position);return e.position===n&&j(e,"name of an anchor node must contain at least one character"),e.anchor=e.input.slice(n,e.position),!0}function z(e,t,n,r){var i=E(e);return function(e){e.anchorMapTransactions.push(Object.create(null))}(e),N(e,t),e.tag=null,e.anchor=null,e.kind=null,e.result=null,B(e,n,r)&&"mapping"===e.kind?(function(e){var t=e.anchorMapTransactions.pop(),n=e.anchorMapTransactions;if(0!==n.length)for(var r=n[n.length-1],i=Object.keys(t),o=0,a=i.length;o<a;o+=1){var u=i[o];l.call(r,u)||(r[u]=t[u])}}(e),!0):(function(e){for(var t=e.anchorMapTransactions.pop(),n=Object.keys(t),r=n.length-1;r>=0;r-=1){var i=t[n[r]];i.existed?e.anchorMap[n[r]]=i.value:delete e.anchorMap[n[r]]}}(e),N(e,i),!1)}function Q(e,n,r,i,o){var a,u,c,s,p,f=1,d=!1,k=!1,x=null;e.depth>=e.maxDepth&&j(e,"nesting exceeded maxDepth ("+e.maxDepth+")"),e.depth+=1,null!==e.listener&&e.listener("open",e),e.tag=null,e.anchor=null,e.kind=null,e.result=null;var I=a=u=4===r||3===r;if(i&&K(e,!0,-1)&&(d=!0,e.lineIndent>n?f=1:e.lineIndent===n?f=0:e.lineIndent<n&&(f=-1)),1===f)for(;;){var T=e.input.charCodeAt(e.position),O=E(e);if(d&&(33===T&&null!==e.tag||38===T&&null!==e.anchor))break;if(!$(e)&&!Z(e))break;null===x&&(x=O),K(e,!0,-1)?(d=!0,u=I,e.lineIndent>n?f=1:e.lineIndent===n?f=0:e.lineIndent<n&&(f=-1)):u=!1}if(u&&(u=d||o),1===f||4===r)if(s=1===r||2===r?n:n+1,p=e.position-e.lineStart,1===f)if(u&&(P(e,p)||B(e,p,s))||function(e,t){var n,r,i,o,a,l,u,c,s,p,f,d=!0,h=e.tag,m=e.anchor,y=Object.create(null),v=e.input.charCodeAt(e.position);if(91===v)a=93,c=!1,o=[];else{if(123!==v)return!1;a=125,c=!0,o={}}for(null!==e.anchor&&F(e,e.anchor,o),v=e.input.charCodeAt(++e.position);0!==v;){if(K(e,!0,t),(v=e.input.charCodeAt(e.position))===a)return e.position++,e.tag=h,e.anchor=m,e.kind=c?"mapping":"sequence",e.result=o,!0;d?44===v&&j(e,"expected the node content, but found ','"):j(e,"missed comma between flow collection entries"),f=null,l=u=!1,63===v&&g(e.input.charCodeAt(e.position+1))&&(l=u=!0,e.position++,K(e,!0,t)),n=e.line,r=e.lineStart,i=e.position,Q(e,t,1,!1,!0),p=e.tag,s=e.result,K(e,!0,t),v=e.input.charCodeAt(e.position),!u&&e.line!==n||58!==v||(l=!0,v=e.input.charCodeAt(++e.position),K(e,!0,t),Q(e,t,1,!1,!0),f=e.result),c?q(e,o,y,p,s,f,n,r,i):l?o.push(q(e,null,y,p,s,f,n,r,i)):o.push(s),K(e,!0,t),44===(v=e.input.charCodeAt(e.position))?(d=!0,v=e.input.charCodeAt(++e.position)):d=!1}j(e,"unexpected end of the stream within a flow collection")}(e,s))k=!0;else{var M=e.input.charCodeAt(e.position);null!==x&&I&&!u&&124!==M&&62!==M&&z(e,x,x.position-x.lineStart,s)||a&&function(e,n){var r,i,o=1,a=!1,l=!1,u=n,c=0,s=!1,p=e.input.charCodeAt(e.position);if(124===p)r=!1;else{if(62!==p)return!1;r=!0}for(e.kind="scalar",e.result="";0!==p;)if(43===(p=e.input.charCodeAt(++e.position))||45===p)1===o?o=43===p?3:2:j(e,"repeat of a chomping mode identifier");else{if(!((i=A(p))>=0))break;0===i?j(e,"bad explicit indentation width of a block scalar; it cannot be less than one"):l?j(e,"repeat of an indentation width identifier"):(u=n+i-1,l=!0)}if(m(p)){do{p=e.input.charCodeAt(++e.position)}while(m(p));if(35===p)do{p=e.input.charCodeAt(++e.position)}while(!h(p)&&0!==p)}for(;0!==p;){for(Y(e),e.lineIndent=0,p=e.input.charCodeAt(e.position);(!l||e.lineIndent<u)&&32===p;)e.lineIndent++,p=e.input.charCodeAt(++e.position);if(!l&&e.lineIndent>u&&(u=e.lineIndent),h(p))c++;else{if(l||0!==u||j(e,"missing indentation for block scalar"),e.lineIndent<u){3===o?e.result+=t.repeat("\n",a?1+c:c):1===o&&a&&(e.result+="\n");break}r?m(p)?(s=!0,e.result+=t.repeat("\n",a?1+c:c)):s?(s=!1,e.result+=t.repeat("\n",c+1)):0===c?a&&(e.result+=" "):e.result+=t.repeat("\n",c):e.result+=t.repeat("\n",a?1+c:c),a=!0,l=!0,c=0;for(var f=e.position;!h(p)&&0!==p;)p=e.input.charCodeAt(++e.position);_(e,f,e.position,!1)}}return!0}(e,s)||function(e,t){var n,r,i=e.input.charCodeAt(e.position);if(39!==i)return!1;for(e.kind="scalar",e.result="",e.position++,n=r=e.position;0!==(i=e.input.charCodeAt(e.position));)if(39===i){if(_(e,n,e.position,!0),39!==(i=e.input.charCodeAt(++e.position)))return!0;n=e.position,e.position++,r=e.position}else h(i)?(_(e,n,r,!0),H(e,K(e,!1,t)),n=r=e.position):e.position===e.lineStart&&R(e)?j(e,"unexpected end of the document within a single quoted scalar"):(e.position++,m(i)||(r=e.position));j(e,"unexpected end of the stream within a single quoted scalar")}(e,s)||function(e,t){var n,r,i,o=e.input.charCodeAt(e.position);if(34!==o)return!1;for(e.kind="scalar",e.result="",e.position++,n=r=e.position;0!==(o=e.input.charCodeAt(e.position));){if(34===o)return _(e,n,e.position,!0),e.position++,!0;if(92===o){if(_(e,n,e.position,!0),h(o=e.input.charCodeAt(++e.position)))K(e,!1,t);else if(o<256&&C[o])e.result+=S[o],e.position++;else if((i=b(o))>0){for(var a=i,l=0;a>0;a--)(i=v(o=e.input.charCodeAt(++e.position)))>=0?l=(l<<4)+i:j(e,"expected hexadecimal character");e.result+=w(l),e.position++}else j(e,"unknown escape sequence");n=r=e.position}else h(o)?(_(e,n,r,!0),H(e,K(e,!1,t)),n=r=e.position):e.position===e.lineStart&&R(e)?j(e,"unexpected end of the document within a double quoted scalar"):(e.position++,m(o)||(r=e.position))}j(e,"unexpected end of the stream within a double quoted scalar")}(e,s)?k=!0:!function(e){var t=e.input.charCodeAt(e.position);if(42!==t)return!1;t=e.input.charCodeAt(++e.position);for(var n=e.position;0!==t&&!g(t)&&!y(t);)t=e.input.charCodeAt(++e.position);e.position===n&&j(e,"name of an alias node must contain at least one character");var r=e.input.slice(n,e.position);return l.call(e.anchorMap,r)||j(e,'unidentified alias "'+r+'"'),e.result=e.anchorMap[r],K(e,!0,-1),!0}(e)?function(e,t,n){var r,i,o,a,l,u,c=e.kind,s=e.result,p=e.input.charCodeAt(e.position);if(g(p)||y(p)||35===p||38===p||42===p||33===p||124===p||62===p||39===p||34===p||37===p||64===p||96===p)return!1;if(63===p||45===p){var f=e.input.charCodeAt(e.position+1);if(g(f)||n&&y(f))return!1}for(e.kind="scalar",e.result="",r=i=e.position,o=!1;0!==p;){if(58===p){var d=e.input.charCodeAt(e.position+1);if(g(d)||n&&y(d))break}else if(35===p){if(g(e.input.charCodeAt(e.position-1)))break}else{if(e.position===e.lineStart&&R(e)||n&&y(p))break;if(h(p)){if(a=e.line,l=e.lineStart,u=e.lineIndent,K(e,!1,-1),e.lineIndent>=t){o=!0,p=e.input.charCodeAt(e.position);continue}e.position=i,e.line=a,e.lineStart=l,e.lineIndent=u;break}}o&&(_(e,r,i,!1),H(e,e.line-a),r=i=e.position,o=!1),m(p)||(i=e.position+1),p=e.input.charCodeAt(++e.position)}return _(e,r,i,!1),!!e.result||(e.kind=c,e.result=s,!1)}(e,s,1===r)&&(k=!0,null===e.tag&&(e.tag="?")):(k=!0,null===e.tag&&null===e.anchor||j(e,"alias node should not have any properties")),null!==e.anchor&&F(e,e.anchor,e.result)}else 0===f&&(k=u&&P(e,p));if(null===e.tag)null!==e.anchor&&F(e,e.anchor,e.result);else if("?"===e.tag){null!==e.result&&"scalar"!==e.kind&&j(e,'unacceptable node kind for !<?> tag; it should be "scalar", not "'+e.kind+'"');for(var N=0,L=e.implicitTypes.length;N<L;N+=1)if((c=e.implicitTypes[N]).resolve(e.result)){e.result=c.construct(e.result),e.tag=c.tag,null!==e.anchor&&F(e,e.anchor,e.result);break}}else if("!"!==e.tag){if(l.call(e.typeMap[e.kind||"fallback"],e.tag))c=e.typeMap[e.kind||"fallback"][e.tag];else{c=null;for(var D=e.typeMap.multi[e.kind||"fallback"],U=0,W=D.length;U<W;U+=1)if(e.tag.slice(0,D[U].tag.length)===D[U].tag){c=D[U];break}}c||j(e,"unknown tag !<"+e.tag+">"),null!==e.result&&c.kind!==e.kind&&j(e,"unacceptable node kind for !<"+e.tag+'> tag; it should be "'+c.kind+'", not "'+e.kind+'"'),c.resolve(e.result,e.tag)?(e.result=c.construct(e.result,e.tag),null!==e.anchor&&F(e,e.anchor,e.result)):j(e,"cannot resolve a node with !<"+e.tag+"> explicit tag")}return null!==e.listener&&e.listener("close",e),e.depth-=1,null!==e.tag||null!==e.anchor||k}function X(e){var t,n=e.position,r=!1;for(e.version=null,e.checkLineBreaks=e.legacy,e.tagMap=Object.create(null),e.anchorMap=Object.create(null);0!==(t=e.input.charCodeAt(e.position))&&(K(e,!0,-1),t=e.input.charCodeAt(e.position),!(e.lineIndent>0||37!==t));){r=!0,t=e.input.charCodeAt(++e.position);for(var i=e.position;0!==t&&!g(t);)t=e.input.charCodeAt(++e.position);var o=e.input.slice(i,e.position),a=[];for(o.length<1&&j(e,"directive name must not be less than one character in length");0!==t;){for(;m(t);)t=e.input.charCodeAt(++e.position);if(35===t){do{t=e.input.charCodeAt(++e.position)}while(0!==t&&!h(t));break}if(h(t))break;for(i=e.position;0!==t&&!g(t);)t=e.input.charCodeAt(++e.position);a.push(e.input.slice(i,e.position))}0!==t&&Y(e),l.call(L,o)?L[o](e,o,a):M(e,'unknown document directive "'+o+'"')}K(e,!0,-1),0===e.lineIndent&&45===e.input.charCodeAt(e.position)&&45===e.input.charCodeAt(e.position+1)&&45===e.input.charCodeAt(e.position+2)?(e.position+=3,K(e,!0,-1)):r&&j(e,"directives end mark is expected"),Q(e,e.lineIndent-1,4,!1,!0),K(e,!0,-1),e.checkLineBreaks&&c.test(e.input.slice(n,e.position))&&M(e,"non-ASCII line breaks are interpreted as content"),e.documents.push(e.result),e.position===e.lineStart&&R(e)?46===e.input.charCodeAt(e.position)&&(e.position+=3,K(e,!0,-1)):e.position<e.length-1&&j(e,"end of the stream or a document separator is expected")}function ee(e,t){t=t||{},0!==(e=String(e)).length&&(10!==e.charCodeAt(e.length-1)&&13!==e.charCodeAt(e.length-1)&&(e+="\n"),65279===e.charCodeAt(0)&&(e=e.slice(1)));var n=new T(e,t),r=e.indexOf("\0");for(-1!==r&&(n.position=r,j(n,"null byte is not allowed in input")),n.input+="\0";32===n.input.charCodeAt(n.position);)n.lineIndent+=1,n.position+=1;for(;n.position<n.length-1;)X(n);return n.documents}return G.loadAll=function(t,n,r){null!==n&&"object"===e(n)&&void 0===r&&(r=n,n=null);var i=ee(t,r);if("function"!=typeof n)return i;for(var o=0,a=i.length;o<a;o+=1)n(i[o])},G.load=function(e,t){var r=ee(e,t);if(0!==r.length){if(1===r.length)return r[0];throw new n("expected a single document in the stream, but found more")}},G}var ye,ve,be={};function Ae(){if(ye)return be;function e(t){return(e="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(e){return typeof e}:function(e){return e&&"function"==typeof Symbol&&e.constructor===Symbol&&e!==Symbol.prototype?"symbol":typeof e})(t)}ye=1;var t=V(),n=J(),r=me(),i=Object.prototype.toString,o=Object.prototype.hasOwnProperty,a=65279,l={0:"\\0",7:"\\a",8:"\\b",9:"\\t",10:"\\n",11:"\\v",12:"\\f",13:"\\r",27:"\\e",34:'\\"',92:"\\\\",133:"\\N",160:"\\_",8232:"\\L",8233:"\\P"},u=["y","Y","yes","Yes","YES","on","On","ON","n","N","no","No","NO","off","Off","OFF"],c=/^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;function s(e){var r,i,o=e.toString(16).toUpperCase();if(e<=255)r="x",i=2;else if(e<=65535)r="u",i=4;else{if(!(e<=4294967295))throw new n("code point within a string may not be greater than 0xFFFFFFFF");r="U",i=8}return"\\"+r+t.repeat("0",i-o.length)+o}function p(e){this.schema=e.schema||r,this.indent=Math.max(1,e.indent||2),this.noArrayIndent=e.noArrayIndent||!1,this.skipInvalid=e.skipInvalid||!1,this.flowLevel=t.isNothing(e.flowLevel)?-1:e.flowLevel,this.styleMap=function(e,t){if(null===t)return{};for(var n={},r=Object.keys(t),i=0,a=r.length;i<a;i+=1){var l=r[i],u=String(t[l]);"!!"===l.slice(0,2)&&(l="tag:yaml.org,2002:"+l.slice(2));var c=e.compiledTypeMap.fallback[l];c&&o.call(c.styleAliases,u)&&(u=c.styleAliases[u]),n[l]=u}return n}(this.schema,e.styles||null),this.sortKeys=e.sortKeys||!1,this.lineWidth=e.lineWidth||80,this.noRefs=e.noRefs||!1,this.noCompatMode=e.noCompatMode||!1,this.condenseFlow=e.condenseFlow||!1,this.quotingType='"'===e.quotingType?2:1,this.forceQuotes=e.forceQuotes||!1,this.replacer="function"==typeof e.replacer?e.replacer:null,this.implicitTypes=this.schema.compiledImplicit,this.explicitTypes=this.schema.compiledExplicit,this.tag=null,this.result="",this.duplicates=[],this.usedDuplicates=null}function f(e,n){for(var r=t.repeat(" ",n),i=0,o="",a=e.length;i<a;){var l=void 0,u=e.indexOf("\n",i);-1===u?(l=e.slice(i),i=a):(l=e.slice(i,u+1),i=u+1),l.length&&"\n"!==l&&(o+=r),o+=l}return o}function d(e,n){return"\n"+t.repeat(" ",e.indent*n)}function h(e){return 32===e||9===e}function m(e){return e>=32&&e<=126||e>=161&&e<=55295&&8232!==e&&8233!==e||e>=57344&&e<=65533&&e!==a||e>=65536&&e<=1114111}function g(e){return m(e)&&e!==a&&13!==e&&10!==e}function y(e,t,n){var r=g(e),i=r&&!h(e);return(n?r:r&&44!==e&&91!==e&&93!==e&&123!==e&&125!==e)&&35!==e&&!(58===t&&!i)||g(t)&&!h(t)&&35===e||58===t&&i}function v(e,t){var n,r=e.charCodeAt(t);return r>=55296&&r<=56319&&t+1<e.length&&(n=e.charCodeAt(t+1))>=56320&&n<=57343?1024*(r-55296)+n-56320+65536:r}function b(e){return/^\n* /.test(e)}function A(e,t,n,r,i,o,l,u){var c,s,p=0,f=null,d=!1,g=!1,A=-1!==r,k=-1,w=m(s=v(e,0))&&s!==a&&!h(s)&&45!==s&&63!==s&&58!==s&&44!==s&&91!==s&&93!==s&&123!==s&&125!==s&&35!==s&&38!==s&&42!==s&&33!==s&&124!==s&&61!==s&&62!==s&&39!==s&&34!==s&&37!==s&&64!==s&&96!==s&&function(e){return!h(e)&&58!==e}(v(e,e.length-1));if(t||l)for(c=0;c<e.length;p>=65536?c+=2:c++){if(!m(p=v(e,c)))return 5;w=w&&y(p,f,u),f=p}else{for(c=0;c<e.length;p>=65536?c+=2:c++){if(10===(p=v(e,c)))d=!0,A&&(g=g||c-k-1>r&&" "!==e[k+1],k=c);else if(!m(p))return 5;w=w&&y(p,f,u),f=p}g=g||A&&c-k-1>r&&" "!==e[k+1]}return d||g?n>9&&b(e)?5:l?2===o?5:2:g?4:3:!w||l||i(e)?2===o?5:2:1}function k(e,t,r,i,o){e.dump=function(){if(0===t.length)return 2===e.quotingType?'""':"''";if(!e.noCompatMode&&(-1!==u.indexOf(t)||c.test(t)))return 2===e.quotingType?'"'+t+'"':"'"+t+"'";var a=e.indent*Math.max(1,r),p=-1===e.lineWidth?-1:Math.max(Math.min(e.lineWidth,40),e.lineWidth-a),d=i||e.flowLevel>-1&&r>=e.flowLevel;switch(A(t,d,e.indent,p,function(t){return function(e,t){for(var n=0,r=e.implicitTypes.length;n<r;n+=1)if(e.implicitTypes[n].resolve(t))return!0;return!1}(e,t)},e.quotingType,e.forceQuotes&&!i,o)){case 1:return t;case 2:return"'"+t.replace(/'/g,"''")+"'";case 3:return"|"+w(t,e.indent)+x(f(t,a));case 4:return">"+w(t,e.indent)+x(f(function(e,t){var n,r,i=/(\n+)([^\n]*)/g,o=(l=e.indexOf("\n"),l=-1!==l?l:e.length,i.lastIndex=l,C(e.slice(0,l),t)),a="\n"===e[0]||" "===e[0];var l;for(;r=i.exec(e);){var u=r[1],c=r[2];n=" "===c[0],o+=u+(a||n||""===c?"":"\n")+C(c,t),a=n}return o}(t,p),a));case 5:return'"'+function(e){for(var t="",n=0,r=0;r<e.length;n>=65536?r+=2:r++){n=v(e,r);var i=l[n];!i&&m(n)?(t+=e[r],n>=65536&&(t+=e[r+1])):t+=i||s(n)}return t}(t)+'"';default:throw new n("impossible error: invalid scalar style")}}()}function w(e,t){var n=b(e)?String(t):"",r="\n"===e[e.length-1];return n+(r&&("\n"===e[e.length-2]||"\n"===e)?"+":r?"":"-")+"\n"}function x(e){return"\n"===e[e.length-1]?e.slice(0,-1):e}function C(e,t){if(""===e||" "===e[0])return e;for(var n,r,i=/ [^ ]/g,o=0,a=0,l=0,u="";n=i.exec(e);)(l=n.index)-o>t&&(r=a>o?a:l,u+="\n"+e.slice(o,r),o=r+1),a=l;return u+="\n",e.length-o>t&&a>o?u+=e.slice(o,a)+"\n"+e.slice(a+1):u+=e.slice(o),u.slice(1)}function S(e,t,n,r){for(var i="",o=e.tag,a=0,l=n.length;a<l;a+=1){var u=n[a];e.replacer&&(u=e.replacer.call(n,String(a),u)),(T(e,t+1,u,!0,!0,!1,!0)||void 0===u&&T(e,t+1,null,!0,!0,!1,!0))&&(r&&""===i||(i+=d(e,t)),e.dump&&10===e.dump.charCodeAt(0)?i+="-":i+="- ",i+=e.dump)}e.tag=o,e.dump=i||"[]"}function I(t,r,a){for(var l=a?t.explicitTypes:t.implicitTypes,u=0,c=l.length;u<c;u+=1){var s=l[u];if((s.instanceOf||s.predicate)&&(!s.instanceOf||"object"===e(r)&&r instanceof s.instanceOf)&&(!s.predicate||s.predicate(r))){if(a?s.multi&&s.representName?t.tag=s.representName(r):t.tag=s.tag:t.tag="?",s.represent){var p=t.styleMap[s.tag]||s.defaultStyle,f=void 0;if("[object Function]"===i.call(s.represent))f=s.represent(r,p);else{if(!o.call(s.represent,p))throw new n("!<"+s.tag+'> tag resolver accepts not "'+p+'" style');f=s.represent[p](r,p)}t.dump=f}return!0}}return!1}function T(e,t,r,o,a,l,u){e.tag=null,e.dump=r,I(e,r,!1)||I(e,r,!0);var c=i.call(e.dump),s=o;o&&(o=e.flowLevel<0||e.flowLevel>t);var p,f,h="[object Object]"===c||"[object Array]"===c;if(h&&(f=-1!==(p=e.duplicates.indexOf(r))),(null!==e.tag&&"?"!==e.tag||f||2!==e.indent&&t>0)&&(a=!1),f&&e.usedDuplicates[p])e.dump="*ref_"+p;else{if(h&&f&&!e.usedDuplicates[p]&&(e.usedDuplicates[p]=!0),"[object Object]"===c)o&&0!==Object.keys(e.dump).length?(!function(e,t,r,i){var o="",a=e.tag,l=Object.keys(r);if(!0===e.sortKeys)l.sort();else if("function"==typeof e.sortKeys)l.sort(e.sortKeys);else if(e.sortKeys)throw new n("sortKeys must be a boolean or a function");for(var u=0,c=l.length;u<c;u+=1){var s="";i&&""===o||(s+=d(e,t));var p=l[u],f=r[p];if(e.replacer&&(f=e.replacer.call(r,p,f)),T(e,t+1,p,!0,!0,!0)){var h=null!==e.tag&&"?"!==e.tag||e.dump&&e.dump.length>1024;h&&(e.dump&&10===e.dump.charCodeAt(0)?s+="?":s+="? "),s+=e.dump,h&&(s+=d(e,t)),T(e,t+1,f,!0,h)&&(e.dump&&10===e.dump.charCodeAt(0)?s+=":":s+=": ",o+=s+=e.dump)}}e.tag=a,e.dump=o||"{}"}(e,t,e.dump,a),f&&(e.dump="&ref_"+p+e.dump)):(!function(e,t,n){for(var r="",i=e.tag,o=Object.keys(n),a=0,l=o.length;a<l;a+=1){var u="";""!==r&&(u+=", "),e.condenseFlow&&(u+='"');var c=o[a],s=n[c];e.replacer&&(s=e.replacer.call(n,c,s)),T(e,t,c,!1,!1)&&(e.dump.length>1024&&(u+="? "),u+=e.dump+(e.condenseFlow?'"':"")+":"+(e.condenseFlow?"":" "),T(e,t,s,!1,!1)&&(r+=u+=e.dump))}e.tag=i,e.dump="{"+r+"}"}(e,t,e.dump),f&&(e.dump="&ref_"+p+" "+e.dump));else if("[object Array]"===c)o&&0!==e.dump.length?(e.noArrayIndent&&!u&&t>0?S(e,t-1,e.dump,a):S(e,t,e.dump,a),f&&(e.dump="&ref_"+p+e.dump)):(!function(e,t,n){for(var r="",i=e.tag,o=0,a=n.length;o<a;o+=1){var l=n[o];e.replacer&&(l=e.replacer.call(n,String(o),l)),(T(e,t,l,!1,!1)||void 0===l&&T(e,t,null,!1,!1))&&(""!==r&&(r+=","+(e.condenseFlow?"":" ")),r+=e.dump)}e.tag=i,e.dump="["+r+"]"}(e,t,e.dump),f&&(e.dump="&ref_"+p+" "+e.dump));else{if("[object String]"!==c){if("[object Undefined]"===c)return!1;if(e.skipInvalid)return!1;throw new n("unacceptable kind of an object to dump "+c)}"?"!==e.tag&&k(e,e.dump,t,l,s)}if(null!==e.tag&&"?"!==e.tag){var m=encodeURI("!"===e.tag[0]?e.tag.slice(1):e.tag).replace(/!/g,"%21");m="!"===e.tag[0]?"!"+m:"tag:yaml.org,2002:"===m.slice(0,18)?"!!"+m.slice(18):"!<"+m+">",e.dump=m+" "+e.dump}}return!0}function O(e,t){var n=[],r=[];j(e,n,r);for(var i=r.length,o=0;o<i;o+=1)t.duplicates.push(n[r[o]]);t.usedDuplicates=new Array(i)}function j(t,n,r){if(null!==t&&"object"===e(t)){var i=n.indexOf(t);if(-1!==i)-1===r.indexOf(i)&&r.push(i);else if(n.push(t),Array.isArray(t))for(var o=0,a=t.length;o<a;o+=1)j(t[o],n,r);else for(var l=Object.keys(t),u=0,c=l.length;u<c;u+=1)j(t[l[u]],n,r)}}return be.dump=function(e,t){var n=new p(t=t||{});n.noRefs||O(e,n);var r=e;return n.replacer&&(r=n.replacer.call({"":r},"",r)),T(n,0,r,!0,!0)?n.dump+"\n":""},be}var ke=t(function(){if(ve)return $;ve=1;var e=ge(),t=Ae();function n(e,t){return function(){throw new Error("Function yaml."+e+" is removed in js-yaml 4. Use yaml."+t+" instead, which is now safe by default.")}}return $.Type=z(),$.Schema=Q(),$.FAILSAFE_SCHEMA=ne(),$.JSON_SCHEMA=le(),$.CORE_SCHEMA=ue(),$.DEFAULT_SCHEMA=me(),$.load=e.load,$.loadAll=e.loadAll,$.dump=t.dump,$.YAMLException=J(),$.types={binary:pe(),float:ae(),map:te(),null:re(),pairs:de(),set:he(),timestamp:ce(),bool:ie(),int:oe(),merge:se(),omap:fe(),seq:ee(),str:X()},$.safeLoad=n("safeLoad","load"),$.safeLoadAll=n("safeLoadAll","loadAll"),$.safeDump=n("safeDump","dump"),$}()),we=ke.Type,xe=ke.Schema,Ce=ke.FAILSAFE_SCHEMA,Se=ke.JSON_SCHEMA,Ie=ke.CORE_SCHEMA,Te=ke.DEFAULT_SCHEMA,Oe=ke.load,je=ke.loadAll,Me=ke.dump,Fe=ke.YAMLException,Ee=ke.types,Ne=ke.safeLoad,Le=ke.safeLoadAll,_e=ke.safeDump;e.CORE_SCHEMA=Ie,e.DEFAULT_SCHEMA=Te,e.FAILSAFE_SCHEMA=Ce,e.JSON_SCHEMA=Se,e.Schema=xe,e.Type=we,e.YAMLException=Fe,e.default=ke,e.dump=Me,e.load=Oe,e.loadAll=je,e.safeDump=_e,e.safeLoad=Ne,e.safeLoadAll=Le,e.types=Ee,Object.defineProperty(e,"__esModule",{value:!0})});
return module.exports;})();

// An unquoted Jinja value (`visible_template: {{ is_state(...) }}`) is a
// flow mapping to any real YAML parser, but the old subset parser accepted
// it as a string and people have configs typed that way — so such values get
// quoted before parsing. Lines inside a block scalar (| / >) are left alone.
function rocYamlQuoteJinja(text){
  const lines=String(text).split('\n');
  let blockInd=-1;
  for(let i=0;i<lines.length;i++){
    const l=lines[i];
    const ind=l.length-l.replace(/^\s+/,'').length;
    if(blockInd>=0){
      if(!l.trim()||ind>blockInd)continue;
      blockInd=-1;
    }
    const m=/^(\s*(?:-\s+)*(?:[^\s#'"\-{\[][^#]*?:\s+)?)(\{[{%].*?)\s*$/.exec(l);
    if(m){lines[i]=m[1]+"'"+m[2].replace(/'/g,"''")+"'";continue;}
    if(/(?:^|:\s|-\s)\s*[|>][+-]?\d*[+-]?\s*(?:#.*)?$/.test(l))blockInd=ind;
  }
  return lines.join('\n');
}
function rocYamlErr(e){
  if(e&&e.reason)return e.reason.charAt(0).toUpperCase()+e.reason.slice(1)+(e.mark?' (line '+(e.mark.line+1)+', column '+(e.mark.column+1)+')':'');
  return(e&&e.message)||'Invalid YAML';
}
// Throws on invalid YAML; empty text → null.
function _yParse(text){
  const v=rocJsYaml.load(rocYamlQuoteJinja(text));
  return v===undefined?null:v;
}
// lineWidth -1: never fold long strings (templates, URLs) onto extra lines.
function _yDump(v){
  if(v===undefined)return'';
  return rocJsYaml.dump(v,{lineWidth:-1,noRefs:true}).replace(/\n$/,'');
}
// One YAML scalar / inline value (kept for callers of the old helper).
function _yParseScalar(s){return _yParse(String(s));}
const _yaml={
  s:function(o){
    try{return _yDump(o);}catch(_){try{return JSON.stringify(o,null,2);}catch(__){return'';}}
  },
  p:function(s){
    try{return _yParse(s);}catch(_){return null;}
  },
  // Like .p, but returns the parser's own message (shown under the box — C1).
  pe:function(s){
    try{
      const v=_yParse(s);
      return(v===null||v===undefined)?{val:null,err:'Empty or unparsable YAML'}:{val:v,err:null};
    }catch(e){return{val:null,err:rocYamlErr(e)};}
  }
};

// B1 (BUG_UX_ANALYSIS_v6.15.1.md report, §Part 2 B1) — REVERTED 2026-09-13.
// The zone tap_action YAML box was spiked as an upgrade from a plain
// <textarea> to HA's real <ha-yaml-editor> (v6.15.4), then given two
// follow-up fixes after live testing (v6.15.6: box went blank on reopen;
// v6.15.7: typing caused a full refresh on every keystroke). BOTH fixes
// passed every jsdom test written for them (a stub <ha-yaml-editor> in a
// dedicated realm) yet BOTH problems persisted live in the user's real HA
// dashboard afterwards — meaning the actual cause lives somewhere this
// project's test harness cannot see at all (no real HA frontend, no real
// <ha-yaml-editor>/CodeMirror, no real Lovelace dashboard DOM). The prime
// remaining suspect, never confirmed: this card's own aggressive
// MutationObserver (_wireLayoutObservers, watching hui-panel-view.shadowRoot
// + hui-card-options.shadowRoot for ANY DOM mutation to synchronously
// re-pin layout) reacting to the box's own auto-grow-while-typing behavior,
// entirely independent of this editor's own config-changed/setConfig cycle
// — which would explain why fixing that cycle twice didn't help.
// Rather than keep guessing at further live-tested fixes, the box has been
// reverted to a plain <textarea> (identical to every other YAML box in this
// editor) at the user's request. C1 (inline error text) is UNAFFECTED and
// still applies to this box like every other. Do not re-attempt an
// <ha-yaml-editor>/B3/B4-style upgrade without first getting real diagnostic
// data from the user's own browser devtools (Elements/Console while typing)
// — two blind attempts based on jsdom-only theories both failed live.

const FILTER_PROPS=[
  {key:'brightness', label:'Brightness', min:0,max:4,  step:0.05,dflt:1,unit:''},
  {key:'sepia',      label:'Sepia',      min:0,max:1,  step:0.05,dflt:0,unit:''},
  {key:'saturate',   label:'Saturate',   min:0,max:3,  step:0.05,dflt:1,unit:''},
  {key:'hue-rotate', label:'Hue rotate', min:0,max:360,step:1,   dflt:0,unit:'deg'},
  {key:'contrast',   label:'Contrast',   min:0,max:3,  step:0.05,dflt:1,unit:''},
  {key:'blur',       label:'Blur',       min:0,max:20, step:0.5, dflt:0,unit:'px'},
];

FILTER_PROPS.forEach(function(p){p._re=new RegExp(p.key.replace(/-/g,'\\-')+'\\(([\\d.]+)'+(p.unit||'')+'\\)');});
function parseFilterStr(str){
  const r={};
  FILTER_PROPS.forEach(function(p){r[p.key]=p.dflt;});
  if(!str||str==='none')return r;
  FILTER_PROPS.forEach(function(p){
    const m=str.match(p._re);
    if(m)r[p.key]=parseFloat(m[1]);
  });
  return r;
}

function buildFilterStr(obj){
  const parts=FILTER_PROPS
    .filter(function(p){return obj[p.key]!==undefined&&Math.abs(obj[p.key]-p.dflt)>0.001;})
    .map(function(p){return p.key+'('+obj[p.key]+p.unit+')';});
  return parts.length?parts.join(' '):'none';
}

// ----- The card editor HA shows (7.6.0): a launcher for the Studio ---------------------------------
// Home Assistant's card-editor dialog shows this element (getConfigElement). It opens the Studio
// (room-overlay-card-studio.js, loaded on demand) — or the wizard on a card with nothing in it —
// and offers the two basics that need no Studio: haptic feedback and switching off the legacy
// Edit mode. The Studio edits everything else; its Apply comes back here and goes to HA's dialog
// as config-changed. YAML: HA's own "Show code editor", or YAML in the Studio.
//
// The 6.x tabbed editor ("Classic editor", 367 KB of this file until 7.5) was removed in 7.6.0:
// the Studio's Properties form covers every key it had (V7_PLAN §8).
class RoomOverlayCardEditor extends HTMLElement{
  constructor(){super();this._config=null;this._hass=null;this._editRoomIdx=0;this._editGlobal=false;this._roomIdxInit=false;this._rocPosHandler=null;}
  setConfig(cfg){
    this._config=rocMigrateLayout(cfg);
    // open the Studio on the room the card was showing (the card remembers it per config)
    if(!this._roomIdxInit){this._roomIdxInit=true;this._editRoomIdx=rocEdInitRoom(this._config);}
    this._render();
  }
  set hass(h){this._hass=h;}
  connectedCallback(){this._listen();}
  disconnectedCallback(){if(this._rocPosHandler){window.removeEventListener('roc-pos-update',this._rocPosHandler);this._rocPosHandler=null;}}
  _fire(c){
    this.dispatchEvent(new CustomEvent('config-changed',{bubbles:true,composed:true,detail:{config:Object.assign({type:'custom:room-overlay-card'},c)}}));
  }
  // The legacy Edit mode (test_mode) moves elements on the dashboard card itself; those moves
  // reach HA through this dialog, as they did through the classic editor.
  _listen(){
    if(this._rocPosHandler)return;
    const self=this;
    this._rocPosHandler=function(e){
      if(!self._config||!self._config.test_mode||RoomOverlayCard._rocStudioOpen)return;
      const nc=e.detail&&e.detail.config;
      if(!nc||cfgKey(nc)!==cfgKey(self._config))return; // another card in Edit mode
      delete nc._roc_preview;
      self._config=nc;self._fire(nc);
    };
    window.addEventListener('roc-pos-update',this._rocPosHandler);
  }
  _render(){
    const c=this._config;if(!c)return;
    const self=this,e=function(s){return escA(String(s==null?'':s));};
    const rooms=Array.isArray(c.rooms)?c.rooms:[];
    const pages=rooms.filter(function(r){return r&&(r.overview||r.floorplan);});
    const nRooms=rooms.length-pages.length,nOv=rooms.filter(function(r){return r&&r.overview;}).length,nFp=rooms.filter(function(r){return r&&r.floorplan&&!r.overview;}).length;
    const nSec=Array.isArray(c.sections)?c.sections.length:0;
    const empty=!rooms.length&&rocIsStubImg(c.base_image)&&!c.base_camera&&!['zones','icons','labels','badges','gauges','blinds','elements','overlays','vacuum_widgets'].some(function(k){return Array.isArray(c[k])&&c[k].length;});
    const sum=empty?'A new card — nothing configured yet.':[rooms.length?nRooms+' room'+(nRooms===1?'':'s'):'one room (no rooms list)',nOv?'overview page':'',nFp?nFp+' floor plan page'+(nFp===1?'':'s'):'',nSec?nSec+' section'+(nSec===1?'':'s'):''].filter(Boolean).join(' · ');
    const btn=function(id,icon,label,primary){return'<button id="'+id+'" type="button" style="padding:'+(primary?'10px 18px':'8px 14px')+';border-radius:8px;border:'+(primary?'none':'1px solid var(--primary-color)')+';background:'+(primary?'var(--primary-color)':'none')+';color:'+(primary?'var(--text-primary-color,#fff)':'var(--primary-color)')+';cursor:pointer;font-size:'+(primary?'14px':'13px')+';font-weight:600;display:inline-flex;align-items:center;gap:8px;"><ha-icon icon="'+icon+'" style="--mdc-icon-size:'+(primary?'20px':'18px')+';"></ha-icon>'+label+'</button>';};
    this.innerHTML='<div class="roc-ed roc-launch" style="padding:8px;">'
      +'<div style="display:flex;align-items:baseline;gap:8px;padding:0 4px 10px;"><span style="font-weight:600;font-size:13px;">Room Overlay Card</span><span style="font-size:11px;color:var(--secondary-text-color);">v'+e(ROC_VERSION)+'</span></div>'
      +'<div style="margin:0 4px 12px;padding:16px;border:1px solid var(--divider-color);border-radius:12px;background:var(--secondary-background-color,rgba(127,127,127,.08));">'
        +'<div style="font-size:15px;font-weight:600;margin-bottom:6px;">Room Card Studio</div>'
        +'<div style="font-size:13px;line-height:1.5;color:var(--secondary-text-color);margin-bottom:12px;">This card is edited in the Studio: the card on a large canvas, drag and drop, a form for every setting, undo, the overview and floor plan pages. Changes come back here and are saved with the dashboard as usual.</div>'
        +'<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">'
          +(empty?btn('roc-wizard','mdi:auto-fix','Start with the wizard',true)+btn('roc-studio','mdi:fullscreen','Open Studio',false)
                 :btn('roc-studio','mdi:fullscreen','Open Studio',true)+btn('roc-wizard','mdi:auto-fix','Wizard',false))
        +'</div>'
        +'<div id="roc-studio-msg" style="font-size:12px;color:var(--error-color);margin-top:8px;"></div>'
        +'<div data-roc-summary style="font-size:12px;color:var(--secondary-text-color);margin-top:10px;">'+e(sum)+'</div>'
      +'</div>'
      +'<div style="margin:0 4px 4px;display:flex;flex-direction:column;gap:8px;">'
        +'<label title="Vibrates on tap/hold actions, and on the moment a hold registers (mobile browsers that support it)." style="display:inline-flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input id="roc-l-haptic" type="checkbox"'+(c.haptic!==false?' checked':'')+' style="width:16px;height:16px;cursor:pointer;"><ha-icon icon="mdi:vibrate" style="--mdc-icon-size:16px;"></ha-icon>Haptic feedback</label>'
        +(c.test_mode?'<label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input id="roc-l-tm" type="checkbox" checked style="width:16px;height:16px;cursor:pointer;">Edit mode (legacy, saved in the card — switch it off)</label>':'')
        +'<div style="font-size:12px;color:var(--secondary-text-color);line-height:1.5;"><ha-icon icon="mdi:code-braces" style="--mdc-icon-size:15px;vertical-align:-3px;"></ha-icon> YAML: <b>Show code editor</b> in this dialog — or <b>YAML</b> in the Studio.</div>'
      +'</div>'
      +'</div>';
    const open=function(wiz){
      const m=self.querySelector('#roc-studio-msg');if(m)m.textContent='';
      const b=self.querySelector(wiz?'#roc-wizard':'#roc-studio');if(b)b.disabled=true;
      rocOpenStudio(Object.assign({from:'editor',editor:self,hass:self._hass},wiz?{wizard:true}:{}))
        .catch(function(err){const mm=self.querySelector('#roc-studio-msg');if(mm)mm.textContent=(err&&err.message)||String(err);})
        .then(function(){if(b)b.disabled=false;});
    };
    const sb=this.querySelector('#roc-studio');if(sb)sb.addEventListener('click',function(){open(false);});
    const wb=this.querySelector('#roc-wizard');if(wb)wb.addEventListener('click',function(){open(true);});
    const hp=this.querySelector('#roc-l-haptic');
    if(hp)hp.addEventListener('change',function(){const nc=Object.assign({},self._config);if(hp.checked)delete nc.haptic;else nc.haptic=false;self._config=nc;self._fire(nc);});
    const tm=this.querySelector('#roc-l-tm');
    if(tm)tm.addEventListener('change',function(){const nc=Object.assign({},self._config);if(!tm.checked)delete nc.test_mode;self._config=nc;self._fire(nc);self._render();});
  }
}
// The room the card last showed (ROC_ROOM_MEM), else the url_sync hash; 0 without rooms.
function rocEdInitRoom(cfg){
  try{
    if(!cfg||!Array.isArray(cfg.rooms)||!cfg.rooms.length)return 0;
    const clamp=function(ri){return Math.max(0,Math.min(ri,cfg.rooms.length-1));};
    const mem=ROC_ROOM_MEM.get(cfgKey(cfg));
    if(mem!=null){const ri=roomMatch(cfg,mem);if(ri>=0)return clamp(ri);}
    const u=cfg.url_sync;
    if(!u||typeof location==='undefined')return 0;
    const key=(typeof u==='string'&&u.trim())?u.trim():'room';
    let val=null;
    String(location.hash||'').replace(/^#/,'').split('&').forEach(function(p){const eq=p.indexOf('=');if(eq>0&&decodeURIComponent(p.slice(0,eq))===key)val=decodeURIComponent(p.slice(eq+1));});
    if(val===null)return 0;
    const ri=roomMatch(cfg,val);
    return ri>=0?clamp(ri):0;
  }catch(_){return 0;}
}

customElements.define('room-overlay-card-editor',RoomOverlayCardEditor);
customElements.get('room-overlay-card').getConfigElement=function(){return document.createElement('room-overlay-card-editor');};
// ----- Studio hook (v6.41.0, V7_PLAN.md §5, D5) -------------------------------------
// The studio is a second file, room-overlay-card-studio.js, next to this one. It is loaded with
// import() the first time someone opens it — a dashboard that only shows the card never
// downloads it. HACS installs every release asset, so the file is there for HACS users; a manual
// install has to copy both files (the error below says so).
//
// The studio never reaches into this file's scope: it gets what it needs through the explicit
// handle below (RoomOverlayCard._rocInternals), so it keeps working whether the card was loaded
// as a module (HACS) or as a classic script.
const ROC_STUDIO_FILE='room-overlay-card-studio.js';
// URL of the studio file: the card's own script URL with the file name swapped, the original
// query kept (HACS' ?hacstag= cache key) and ?v=<version> added so a stale cached studio from an
// older release is never paired with a newer card.
function rocStudioUrl(){return rocAssetUrl(ROC_STUDIO_FILE);}
// v6.47.0: the same for any sibling file (the floor plan renderer, room-overlay-card-floorplan.js).
function rocSelfSrc(){
  const re=/\/room-overlay-card(\.min)?\.js(\?|#|$)/;
  let src='';
  try{
    const ss=document.querySelectorAll('script[src]');
    for(let i=0;i<ss.length;i++){if(re.test(ss[i].src)){src=ss[i].src;break;}}
  }catch(_){}
  if(!src)try{ // fallback: the resource timing entry (scripts injected and removed again)
    const es=performance.getEntriesByType('resource');
    for(let i=es.length-1;i>=0;i--){if(re.test(es[i].name)){src=es[i].name;break;}}
  }catch(_){}
  return src;
}
// Looked up once while this file loads (7.0.2), when its <script> and its resource-timing entry
// are sure to be there — the timing buffer holds 250 entries and a long session overwrites
// nothing but simply stops recording. The lookup at the time of use stays as the first choice.
const ROC_SELF_SRC=rocSelfSrc();
function rocAssetUrl(file){
  const src=rocSelfSrc()||ROC_SELF_SRC;
  if(!src)return null;
  try{
    const u=new URL(src,location.href);
    u.pathname=u.pathname.replace(/[^/]*$/,file);
    u.hash='';
    u.searchParams.set('v',ROC_VERSION);
    return u.href;
  }catch(_){return null;}
}
let rocStudioLoading=null;
function rocLoadStudio(){
  const C=customElements.get('room-overlay-card');
  if(C&&C._rocStudio)return Promise.resolve(C._rocStudio);
  if(rocStudioLoading)return rocStudioLoading;
  const url=rocStudioUrl();
  if(!url)return Promise.reject(new Error('Studio: could not find the URL room-overlay-card.js was loaded from'));
  rocStudioLoading=import(url).then(function(){
    const S=C&&C._rocStudio;
    if(!S)throw new Error('Studio: '+ROC_STUDIO_FILE+' loaded but did not register');
    if(S.version!==ROC_VERSION)console.warn('[room-overlay-card] studio v'+S.version+' with card v'+ROC_VERSION+' — reload the page (browser cache)');
    return S;
  },function(e){
    rocStudioLoading=null;
    console.warn('[room-overlay-card] studio import failed:',url,e);
    throw new Error('Studio file '+ROC_STUDIO_FILE+' not found — it must sit next to room-overlay-card.js');
  });
  return rocStudioLoading;
}
function rocOpenStudio(opts){return rocLoadStudio().then(function(S){return S.open(opts);});}
RoomOverlayCard._rocStudioOpen=false; // set by the studio while it is open (editors ignore canvas relays)
RoomOverlayCard._rocInternals={
  version:ROC_VERSION,
  yaml:_yaml,
  clone:function(o){return rocClone(o);}, // wrapped: rocClone may be the native structuredClone, which throws when called as a method
  migrate:rocMigrateLayout,
  roomMerge:roomMerge,
  cfgKey:cfgKey,
  profile:rocProfile,
  esc:escA,
  studioUrl:rocStudioUrl,
  ROOM_KEYS:ROOM_KEYS,
  rocFollowMs:rocFollowMs, // 8.9.0 — the defaults shown beside follow_wait / follow_hold
  actTypes:ROC_ACT_TYPES, // v6.44.0 — the studio's action builder offers the same types as the editor
  // v6.46.0 — the new-card wizard: the card's domain icons, its placeholder image and how it spots a fresh card
  domainIcon:ROC_DOMAIN_ICON,
  stubImg:ROC_STUB_IMG,
  isStubImg:rocIsStubImg,
  isStubCfg:rocIsStubCfg,
  // v6.47.0 — the floor plan page: the studio loads the renderer through the card
  loadFloorplan:rocLoadFloorplan,
  fpCfg:rocFpCfg,
};
