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
    wat_h:'Voda {t}, ohřívá se',wat_t:'Na {g}',wat:'Teplá voda {t}',wat_g:'Cíl {t}',ready:'hotovo v {t}',low:'Levný proud',high:'Drahý proud',until:'Do {t}',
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
// `low`: back to its lowest, for a layout that counts what is left for it (8.16.2)
function rocOvDockFit(card,low){
  const d=card.shadowRoot&&card.shadowRoot.querySelector('.roc-ov-dock.lab'),n=d?d.querySelectorAll('.ico:not([hidden])').length:0;
  if(!n||!(d.clientWidth>0))return;
  if(d.classList.contains('pics')){
    if(low)d.classList.remove('big');else if(d.classList.contains('big'))return;
    const rt=d.closest('[data-ov-root]'),pm=!!rt&&(rt.classList.contains('roc-ov-pm')||rt.clientHeight<440);d.classList.remove('low');d.classList.toggle('line',pm);const over=pm&&d.scrollWidth>d.clientWidth+1; // 8.16.1: a low page's height belongs to the rooms
    if(over)d.classList.remove('line');d.classList.toggle('low',over);
    d.classList.toggle('sm',d.clientWidth<n*80);if(d.style.getPropertyValue('--roc-dk')!==String(n))d.style.setProperty('--roc-dk',String(n));return; // 8.10.0: pictures stay on one line
  }
  for(let r=1,last=0;r<=n;r++){
    const c=Math.ceil(n/r);if(c===last)continue;last=c;
    if(d.style.getPropertyValue('--roc-dk')!==String(c))d.style.setProperty('--roc-dk',String(c));
    if(d.scrollWidth<=d.clientWidth+1)return;
  }
}
// The dock with pictures on a tablet held upright: `free` px can go to it, its buttons get at most `max` px → what it took (8.16.2)
function rocOvDockGrow(root,free,max){
  const d=root.querySelector('.roc-ov-dock.pics');if(!d||root.clientWidth<600)return 0;
  const was=d.offsetHeight,h=Math.min(max,Math.floor(was+free)-12);if(!(was>0)||h<82||h+12<=was)return 0;
  d.classList.remove('line','low');d.classList.add('big');d.style.setProperty('--roc-dh',h+'px');
  return h+12-was;
}
const ROC_DK_MAX=150;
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
    rocOvDockFit(card,true);
    const V=(card._ovSt||[]).filter(function(v){return v.want;});
    V.forEach(function(v){v.el.hidden=false;});
    const less=V.filter(function(v){return!v.active;}).reverse().concat(V.filter(function(v){return v.active;}).reverse());
    // the room you are in gives way first, down to a low picture; counted with the height it has now, a row was hidden or
    // not by what the page looked like before (8.16.2)
    const me=root.querySelector('[data-ov-me]'),low=me?Math.max(104,W*.4):0,room=function(){H=grid.clientHeight;return H>0?H+(me?me.offsetHeight-low:0):0;};
    let R=room();
    while(J.h+bd>R+1&&less.length>2){less.shift().el.hidden=true;R=room();}
    rocOvDockGrow(root,R-bd-J.h,104);H=grid.clientHeight;
    // it takes what the others leave, within reason (8.7.0)
    if(me&&H>0){const all=H+me.offsetHeight,h=Math.round(Math.max(104,Math.min(W/1.8,all-bd-J.h)));if(Math.abs(h-me.offsetHeight)>.5)me.style.height=h+'px';H=all-h;}
    // what is left on a tablet makes the dock's pictures bigger, before the labels take a part (8.16.2)
    if(H>0)H-=rocOvDockGrow(root,H-bd-J.h,ROC_DK_MAX);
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
const ROC_ST_TYPES=['entity','heating','hot_water','tariff','appliances','vacuums','dehumidifiers','battery','updates'];
const ROC_ST_ICON={heating:'mdi:fire',hot_water:'mdi:water',tariff:'mdi:flash',appliances:'mdi:washing-machine',vacuums:'roc:vacuum',dehumidifiers:'mdi:air-humidifier',battery:'mdi:battery-alert-variant-outline',updates:'mdi:package-up',entity:'mdi:information-outline'};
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
  // 8.10.0: in the column the rows with `task: true` stand above the others, a card each
  const box=function(cls,want){const h=rows.map(function(r,i){
    if((only&&only.indexOf(i)<0)||(side&&!!r.task!==want))return'';
    return'<button type="button" class="roc-ovs-r'+(P.indexOf(i)>=0?' wp':(side&&rocScOn(r)?' wc':''))+'" data-ovs="'+i+'" hidden>'+(P.indexOf(i)>=0?'<span class="pic" data-ovs-pic="'+i+'"></span>':'')+rocLensIconHtml('ovs'+i,r.icon||ROC_ST_ICON[r.type],'26px')+'<span class="s"><b></b><span></span></span>'+(side&&rocScOn(r)&&P.indexOf(i)<0?'<span class="ch" hidden></span>':'')+'</button>';
  }).join('');return h||cls?h&&'<div class="roc-ovs'+cls+'"'+(cls?'':' data-ov-st')+'>'+h+'</div>':'';};
  return rows.length?(side?box(' tasks',true):'')+box('',false):'';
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
    const M=rooms.map(function(q){return{n:rocHpName(X.hass,q),m:rocHpModel(X.hass,X.house,S[q.entity])};}),hot=M.filter(function(q){return q.m.on&&!q.m.held&&(q.m.action==='heating'||q.m.action==='preheating');});
    const low=M.filter(function(q){return q.m.on&&isFinite(q.m.target-q.m.cur);}).sort(function(a,b){return(b.m.target-b.m.cur)-(a.m.target-a.m.cur);})[0];
    const say=function(q,nm){return(nm?q.n+' ':'')+rocO2Deg(L,q.m.cur)+', '+T('target',{t:rocO2Deg(L,q.m.target)});};
    if(M.some(function(q){return q.m.held||(q.m.pause&&/central/.test(q.m.reason));}))return{title:T('heat_p'),text:low?say(low,true):'',color:'',active:false,tap:tap,tiny:{title:T('heat_sp')}};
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
    if(!run.length){const w=rocAaRow(X);if(w)return w;} // 8.12.0: one waits for its time
    if(!run.length)return{title:T('ap_0'),text:names(l.map(nm)),color:'',active:false,tap:{action:'more-info',entity:l[0].entity}};
    const left=function(e){const t=X.now||Date.now(),m=(rocScEnd(S[e.remaining],t)-t)/60000;return m>0?rocO2Dur(L,m):'';}; // 8.16.3: from when it was said, like the chart beside it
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
  if(r.type==='dehumidifiers')return rocApRow(r,X); // 8.10.0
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
    if(r.type==='heating'){rocHpRooms(cAll,def).forEach(function(q){add(q.entity);});add(house.mode);const bt=rocHpBlocks(house);if(bt)add(bt.entity);}
    else if(r.type==='hot_water')add(house.water);
    else if(r.type==='tariff')add(house.tariff&&house.tariff.entity);
    else if(r.type==='vacuums'){if(!r.entities){rocAvSensors(card,def).forEach(add);rocOvVacs(S,def).forEach(add);}}
    else if(r.type==='battery'){if(!r.entities)rocOvBatteries(S).forEach(add);}
    else if(r.type==='dehumidifiers'){rocApIds(cAll).forEach(add);add(house.tariff&&house.tariff.entity);}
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
