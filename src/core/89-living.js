// ---- The living room on the photo (v8.34.0) ---------------------------------------------------------------
// Four more small cards for `elements:`:
// `custom:room-mirror`   a mirror on the photo: the window of the room in it, turned round, with the same sky and the same blinds
// `custom:room-rings`    how busy a computer is, as rings of light on a cabinet or a wall
// `custom:room-chair`    a massage chair: a ring of light while its plug is on, waves along the back while it works
// `custom:room-caption`  a word laid on a surface of the photo for a while when it changes: the sound mode, the song, a scene
const ROC_LI_STR={en:{on:'on, ready',work:'massage',ready:'on'},cs:{on:'zapnuté, čeká',work:'masíruje',ready:'zapnuté'}};
function rocLiT(lang){return ROC_LI_STR[lang]||ROC_LI_STR.en;}

// ---- the mirror ----
const ROC_MI_WIN=[[6,8],[94,12],[94,52],[6,54]];
function rocMiPc(v){const m=/^\s*(-?\d+(?:\.\d+)?)\s*%\s*$/.exec(String(v==null?'':v));return m?+m[1]:NaN;}
function rocMiBox(o){const b={l:rocMiPc(o&&o.left),t:rocMiPc(o&&o.top),w:rocMiPc(o&&o.width),h:rocMiPc(o&&o.height)};return b.w>0&&b.h>0&&isFinite(b.l)&&isFinite(b.t)?b:null;}
// what the mirror shows: the window of the room and the blinds over it, each laid out on a stage of their own (pure).
// view: the room as the card draws it, ids: only these of them. → {stage: box in % of the photo, win: the window in it, items}
function rocMiStage(view,ids){
  const want=function(o){return o&&(!Array.isArray(ids)||!ids.length||ids.indexOf(o.id)>=0);},E=(view&&view.elements||[]).filter(function(e){return rocIsWx(e)&&want(e)&&rocMiBox(e);}),B=(view&&view.blinds||[]).filter(function(b){return want(b)&&rocMiBox(b);});
  const win=rocMiBox(E[0]||B.find(function(b){return b.blind_type!=='screen';})||B[0]);if(!win)return null;
  const over=function(b){const q=rocMiBox(b);return q.l<win.l+win.w&&q.l+q.w>win.l&&q.t<win.t+win.h&&q.t+q.h>win.t;},bl=B.filter(over),all=E.slice(0,1).concat(bl).map(rocMiBox);
  const l=Math.min.apply(null,all.map(function(q){return q.l;})),t=Math.min.apply(null,all.map(function(q){return q.t;})),w=Math.max.apply(null,all.map(function(q){return q.l+q.w;}))-l,h=Math.max.apply(null,all.map(function(q){return q.t+q.h;}))-t,p=function(v){return+v.toFixed(3)+'%';};
  const put=function(o){const q=rocMiBox(o),n=Object.assign({},o,{left:p((q.l-l)/w*100),top:p((q.t-t)/h*100),width:p(q.w/w*100),height:p(q.h/h*100)});['control','portrait','landscape','mobile','desktop','tablet','ultrawide','tap_action','hold_action','double_tap_action','clip_path','group'].forEach(function(k){delete n[k];});return n;};
  return{stage:{l:l,t:t,w:w,h:h},win:{l:(win.l-l)/w,t:(win.t-t)/h,w:win.w/w,h:win.h/h},elements:E.slice(0,1).map(put),blinds:bl.map(put)};
}
class RoomMirror extends HTMLElement{
  static getStubConfig(){return{window:ROC_MI_WIN};}
  setConfig(c){
    if(!c||typeof c!=='object')throw new Error('room-mirror: configuration is missing');
    ['window','corners'].forEach(function(k){if(c[k]!==undefined&&!rocTvCorners(c[k]))throw new Error('room-mirror: `'+k+'` are four [x, y] pairs in %, from the top left clockwise');});
    this._cfg=c;this._build();
  }
  set roomView(v){this._view=v;this._build();} // the room it hangs in, as the card draws it
  set hass(h){this._hass=h;if(this._in){this._in.hass=h;this._light();}}
  // the cloth of a screen hangs in the same light as on the photo: the room has worked it out already
  _light(){
    const self=this,A=this._view&&this._view.card,B=this._in;if(!A||!B||!this._o||!this._o.blinds.some(function(b){return b.blind_type==='screen';}))return;
    const go=function(){self._lr=0;const f=A._gaugeFills||{},t=B._gaugeFills||{};for(const k in t){const a=f[k]&&f[k]._rocCloth,b=t[k]&&t[k]._rocCloth;if(a&&b){if(b.style.background!==a.style.background){b.style.background=a.style.background;b.style.backgroundBlendMode=a.style.backgroundBlendMode;}b.style.filter=a.style.filter;}}};
    if(!this._lr)this._lr=requestAnimationFrame(go);clearTimeout(this._lt);this._lt=setTimeout(go,900); // once more when the photo has loaded
  }
  get hass(){return this._hass;}
  getCardSize(){return 3;}
  connectedCallback(){
    if(!this._box){const sr=this.attachShadow({mode:'open'});sr.innerHTML='<style>:host{display:block;position:relative;aspect-ratio:1/3;pointer-events:none;}.m{position:absolute;inset:0;overflow:hidden;}.s{position:absolute;left:0;top:0;transform-origin:0 0;}</style><div class="m" aria-hidden="true"><div class="s"></div></div>';this._box=sr.querySelector('.m');this._st=sr.querySelector('.s');}
    const self=this;if(!this._ro&&typeof ResizeObserver!=='undefined'){this._ro=new ResizeObserver(function(){self._fit();});this._ro.observe(this);}
    this._build();
  }
  disconnectedCallback(){if(this._ro){this._ro.disconnect();this._ro=null;}cancelAnimationFrame(this._lr);this._lr=0;clearTimeout(this._lt);}
  // the photo it lies on, for the shape of the window
  _photo(){let n=this;for(let i=0;n&&i<12;i++){n=n.parentNode||n.host;if(n&&n.classList&&n.classList.contains('content'))return n.offsetHeight>0?n.offsetWidth/n.offsetHeight:0;if(n&&n.nodeType===11)n=n.host;}return 0;}
  _build(){
    if(!this._st||!this._cfg||!this._view||!this.isConnected)return;
    const o=rocMiStage(this._view,this._cfg.of),k=JSON.stringify(o);if(k===this._k&&this._in)return;this._k=k;this._o=o;this._st.textContent='';this._in=null;if(!o)return;
    const e=this._in=document.createElement('room-overlay-card');e.style.cssText='display:block;width:100%;';this._st.appendChild(e);this._ar=0;this._fit();
  }
  _fit(){
    const o=this._o,e=this._in,w=this.offsetWidth,h=this.offsetHeight;if(!o||!e||!w||!h)return;
    const ar=(this._photo()||16/9)*o.stage.w/o.stage.h,W=320,H=Math.round(W/ar); // as large as it has to be for a reflection
    if(Math.abs(ar-(this._ar||0))>.01){this._ar=ar;
      try{e.setConfig({type:'custom:room-overlay-card',base_image:"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "+W+' '+H+"'/%3E",aspect_ratio:W+'/'+H,border_radius:'0',nav:{style:'none'},follow_mode:'manual',elements:o.elements,blinds:o.blinds,_roc_mini:true,_roc_preview:true,_roc_mirror:true});if(this._hass){e.hass=this._hass;this._light();}}catch(x){console.warn('[room-overlay-card] room-mirror:',x);}}
    const q=(rocTvCorners(this._cfg.window)||ROC_MI_WIN).map(function(p){return[p[0]/100*w,p[1]/100*h];}),rw=o.win.w*W,rh=o.win.h*H,m=rocTvMatrix(rw,rh,q),s=this._st.style;
    s.width=W+'px';s.height=H+'px';s.transform=(m||'none')+' translate('+(rw+o.win.l*W).toFixed(2)+'px,'+(-o.win.t*H).toFixed(2)+'px) scale(-1,1)'; // what is on the left is on the right
    const d=rocStPc(this._cfg.dim,25),g=rocTvCorners(this._cfg.corners);s.filter=d>0?'brightness('+((100-d)/100).toFixed(2)+')':'';
    this._box.style.clipPath=g?'polygon('+g.map(function(p){return p[0]+'% '+p[1]+'%';}).join(',')+')':'';
  }
}

// ---- the rings ----
const ROC_RG_COL=[[94,200,255],[255,176,87],[170,140,255],[96,230,160]];
function rocRgList(c){return(Array.isArray(c&&c.rings)?c.rings:[c&&c.rings]).map(function(q){return typeof q==='string'?{entity:q}:q;}).filter(function(q){return q&&typeof q.entity==='string'&&q.entity;}).slice(0,4);}
function rocRgName(q,s){if(q.name!==undefined)return String(q.name);const t=(q.entity+' '+(s&&s.attributes&&s.attributes.friendly_name||'')).toLowerCase();return/gpu|graf/.test(t)?'GPU':/cpu|proces/.test(t)?'CPU':/ram|mem|pam/.test(t)?'RAM':String(s&&s.attributes&&s.attributes.friendly_name||'').slice(0,10);}
function rocRgModel(c,S,lang,now,unit,demo){
  const on=demo||c.when===undefined||!!evalCond(c.when,S);
  const l=rocRgList(c).map(function(q,i){const s=S[q.entity],mx=rocHcNum(q.max)>0?rocHcNum(q.max):100,v=demo?[34,71,48,60][i]:rocWhGone(s)?NaN:rocHcNum(s.state);return{n:rocRgName(q,s),v:isFinite(v)?Math.max(0,Math.min(1,v/mx)):-1,t:isFinite(v)?String(Math.round(v)):'',c:(q.color&&parseCssColor(String(q.color)))||ROC_RG_COL[i]};});
  const ok=on&&l.some(function(r){return r.v>=0;});
  return{na:!ok,l:l,on:ok,glow:rocStPc(c.glow,50)/50,say:ok?l.filter(function(r){return r.t;}).map(function(r){return r.n+' '+r.t+' %';}).join(', '):''};
}
class RoomRings extends RocSeeThrough{
  static getStubConfig(h){const s=Object.keys((h&&h.states)||{}),f=function(re){return s.filter(function(i){return re.test(i);}).sort()[0];};return{rings:[f(/^sensor\..*(cpu(_?(load|usage|use|percent))?$|processor_use)/),f(/^sensor\..*gpu(_?(load|usage|use|percent))?$/)].filter(Boolean)};}
  _check(c){if(!rocRgList(c).length&&c.rings!==undefined&&[].concat(c.rings).filter(Boolean).length)throw new Error('room-rings: `rings` is a list of sensors');}
  _model(S,lang,now,unit,demo){return rocRgModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _now(o,T,q){const k=Math.min(1,q*2.4);if(!T||!T.v||T.v.length!==o.l.length)return{a:o.on?1:0,v:o.l.map(function(r){return Math.max(0,r.v);})};const d=(o.on?1:0)-T.a;T.a=Math.abs(d)<.01?(o.on?1:0):T.a+d*k;o.l.forEach(function(r,i){const x=Math.max(0,r.v)-T.v[i];T.v[i]=Math.abs(x)<.002?Math.max(0,r.v):T.v[i]+x*k;});return T;}
  _draw(g,w,h,m,t){
    const a=m.a,n=m.l.length;if(a<.01||!n)return;const css=rocWhCss,mix=rocWhMix,col=this._cfg.layout?this._cfg.layout==='column':h>w,nm=this._cfg.names!==false,cw=col?w:w/n,ch=col?h/n:h,r=Math.min(cw*.4,ch*(nm?.34:.42)),lw=Math.max(1,r*.19);
    g.save();g.textAlign='center';g.textBaseline='middle';
    m.l.forEach(function(q,i){const x=col?w/2:cw*(i+.5),y=(col?ch*i:0)+ch*(nm?.42:.5),v=m.v[i],hot=Math.max(0,(v-.75)*4),c=mix(q.c,[255,92,70],hot),b=.3+.7*v,pu=1-.12*v*(.5+.5*Math.sin(t*(1.5+3*v)+i));
      g.globalCompositeOperation='screen';rocWhBlob(g,c,x,y,r*2.1,r*2.1,.34*a*b*pu*m.glow);g.globalCompositeOperation='source-over';
      g.lineCap='round';g.lineWidth=lw;g.strokeStyle=css(mix(c,[120,130,150],.5),.2*a);g.beginPath();g.arc(x,y,r,0,7);g.stroke();
      if(v>.004){const e=-Math.PI/2+6.2832*v;g.strokeStyle=css(mix(c,[255,255,255],.18),.95*a*pu);g.beginPath();g.arc(x,y,r,-Math.PI/2,e);g.stroke();}
      if(q.t){g.fillStyle=css(mix(c,[255,255,255],.82),.96*a);g.font='600 '+(r*.82).toFixed(1)+'px '+m.font;g.fillText(q.t,x,y+r*.05);}
      if(nm&&q.n){g.fillStyle=css(mix(c,[255,255,255],.5),.8*a);g.font='500 '+(r*.42).toFixed(1)+'px '+m.font;g.fillText(q.n,x,y+r*1.52,cw);}});
    g.restore();
  }
  _every(o,T){return T&&(T.a<1||o.l.some(function(r,i){return Math.abs(Math.max(0,r.v)-T.v[i])>.001;}))?50:120;}
}

// ---- the chair ----
const ROC_CR_KNOB=[48,58,5],ROC_CR_PATH=[[24,14,22],[40,52,22],[64,60,14]];
function rocCrModel(c,S,lang,now,unit,demo){
  const T=rocLiT(lang),s=c.switch?S[c.switch]:null,p=c.power?S[c.power]:null,w=rocWhGone(p)?NaN:rocPcW(p),lim=rocHcNum(c.above)>=0?rocHcNum(c.above):50,na=c.switch?rocWhGone(s):!isFinite(w);
  const on=!na&&(!s||s.state==='on'),work=demo||on&&w>lim,st=work?'work':on&&(s||w>0)?'on':'off';
  return{na:st==='off',st:st,glow:rocStPc(c.glow,50)/50,say:st==='work'?T.work:st==='on'?T.on:''};
}
class RoomChair extends RocSeeThrough{
  static getStubConfig(h){const s=Object.keys((h&&h.states)||{}),f=function(re){return s.filter(function(i){return re.test(i);}).sort()[0];},a=f(/^switch\..*(kreslo|chair|massage|masaz)/),b=f(/^sensor\..*(kreslo|chair|massage|masaz).*power$/),o={};if(a)o.switch=a;if(b)o.power=b;return o;}
  _check(c){['knob','head','seat','legs'].forEach(function(k){if(c[k]!==undefined&&!(k==='knob'&&c[k]===false)&&!rocWhSpot(c[k]))throw new Error('room-chair: `'+k+'` is [x, y, width] in %');});}
  _model(S,lang,now,unit,demo){return rocCrModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _now(o,T,q){return rocKiMove(T,{on:o.st==='off'?0:1,wk:o.st==='work'?1:0},['on','wk'],q*2.4);}
  _draw(g,w,h,m,t){
    const css=rocWhCss,C=this._cfg,K=C.knob===false?null:rocWhSpot(C.knob)||ROC_CR_KNOB,c=parseCssColor(String(C.color||''))||[96,236,160],P=['head','seat','legs'].map(function(k,i){const s=rocWhSpot(C[k])||ROC_CR_PATH[i];return[s[0]/100*w,s[1]/100*h,s[2]/100*w];});
    if(m.on<.01&&m.wk<.01)return;g.save();g.globalCompositeOperation='screen';
    if(m.wk>.01){ // waves that run from the head to the feet, across the body
      const at=function(p){const a=(1-p)*(1-p),b=2*p*(1-p),d=p*p,q=[2*P[1][0]-(P[0][0]+P[2][0])/2,2*P[1][1]-(P[0][1]+P[2][1])/2];return[a*P[0][0]+b*q[0]+d*P[2][0],a*P[0][1]+b*q[1]+d*P[2][1],p<.5?P[0][2]+(P[1][2]-P[0][2])*p*2:P[1][2]+(P[2][2]-P[1][2])*(p*2-1)];};
      g.lineCap='round';const n=5;
      for(let i=0;i<n;i++){const p=(t*.16+i/n)%1,A=at(p),B=at(Math.min(1,p+.02)),D=at(Math.max(0,p-.02)),dx=B[0]-D[0],dy=B[1]-D[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,r=A[2]/2,f=Math.pow(Math.sin(Math.PI*p),.7)*m.wk,ux=dx/L*r*.45,uy=dy/L*r*.45;
        rocWhBlob(g,c,A[0],A[1],r*1.25,r*1.25,.2*f*m.glow);
        [[.3,.16],[.15,.34],[.065,.75]].forEach(function(k){g.strokeStyle=css(rocWhMix(c,[255,255,255],k[1]*.5),k[1]*f);g.lineWidth=Math.max(.8,r*k[0]);g.beginPath();g.moveTo(A[0]+nx*r-ux,A[1]+ny*r-uy);g.quadraticCurveTo(A[0]+ux,A[1]+uy,A[0]-nx*r-ux,A[1]-ny*r-uy);g.stroke();});}}
    if(K&&m.on>.01){const x=K[0]/100*w,y=K[1]/100*h,r=K[2]/100*w,pu=m.wk>.5?.75+.25*Math.sin(t*2.6):.8,a=m.on*pu;
      rocWhBlob(g,c,x,y,r*2.5,r*2.5,(.3+.3*m.wk)*a*m.glow);g.lineWidth=Math.max(.9,r*.24);g.strokeStyle=css(c,.6*a);g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.lineWidth=Math.max(.6,r*.1);g.strokeStyle=css(rocWhMix(c,[255,255,255],.7),.9*a);g.stroke();}
    g.restore();
  }
  _every(o,T){return o.st==='work'?50:T&&(T.wk>.01||T.on>.01&&T.on<.99)?60:3000;}
}

// ---- the caption ----
const ROC_CP_NO=/^(|off|none|null|unknown|unavailable|idle|standby|stopped|-)$/i;
// one line, or two when they can be larger: broken at a dash, else at the space nearest to the middle (pure). w, h: the surface in px
function rocCpLines(txt,w,h){
  const size=function(l){return Math.min(h*(l.length>1?.43:.8),w*.96/Math.max(2,Math.max.apply(null,l.map(function(s){return s.length;}))*.57));},one=[txt];if(txt.length<12)return{l:one,s:size(one)};
  let i=txt.indexOf(' - ');const two=i>0?[txt.slice(0,i).trim(),txt.slice(i+3).trim()]:(function(){let b=-1;for(let k=txt.indexOf(' ');k>=0;k=txt.indexOf(' ',k+1))if(b<0||Math.abs(k-txt.length/2)<Math.abs(b-txt.length/2))b=k;return b>0?[txt.slice(0,b),txt.slice(b+1)]:null;})();
  return two&&two[0]&&two[1]&&size(two)>size(one)*1.05?{l:two,s:size(two)}:{l:one,s:size(one)};
}
function rocCpText(c,S){
  const s=c.entity?S[c.entity]:null;if(!s)return'';const raw=String(c.attribute?(s.attributes||{})[c.attribute]??'':s.state).replace(/\s+/g,' ').trim(),N=c.names&&typeof c.names==='object'?c.names:{};
  const k=Object.keys(N).find(function(x){return x.replace(/\s+/g,' ').trim().toLowerCase()===raw.toLowerCase();});if(k!==undefined)return String(N[k]==null?'':N[k]).trim();return ROC_CP_NO.test(raw)?'':raw;
}
function rocCpModel(c,S,lang,now,unit,demo,since){
  const hold=rocHcNum(c.hold)>=0?rocHcNum(c.hold)*1000:12000,on=c.when===undefined||!!evalCond(c.when,S),t=demo?(rocCpText(c,S)||'Dolby Atmos'):on?rocCpText(c,S):'',end=hold?since+hold:Infinity,z=!!t&&(demo||now<end);
  return{na:!z,txt:t,on:z,until:z&&!demo&&isFinite(end)?end:0,glow:rocStPc(c.glow,50)/50,say:z?t:''};
}
class RoomCaption extends RocSeeThrough{
  static getStubConfig(h){const s=Object.keys((h&&h.states)||{});return{entity:s.filter(function(i){return/^sensor\..*(sound_mode|surround|audio_format)/.test(i);}).sort()[0]||''};}
  _html(){return'<style>.d{position:absolute;left:0;top:0;transform-origin:0 0;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;white-space:nowrap;line-height:1.08;font-weight:700;letter-spacing:.01em;opacity:0;transition:opacity 1.1s ease;mix-blend-mode:screen;color:color-mix(in srgb,rgb(var(--c)) 30%,#fff);text-shadow:0 0 .25em rgb(var(--c)),0 0 .8em rgba(var(--c),.75);}.d.on{opacity:.94;}.d span+span{font-size:.82em;font-weight:600;opacity:.9;}@media(prefers-reduced-motion:reduce){.d{transition:none;}}</style><div class="d" aria-hidden="true"></div>';}
  // since when it says this: the state knows it, also after a reload
  _model(S,lang,now,unit,demo){
    const c=this._cfg,t=rocCpText(c,S),s=c.entity&&S[c.entity],on=c.when===undefined||!!evalCond(c.when,S),k=on?t:'';
    if(k!==this._tx){const lc=Date.parse(s&&s.last_changed||'');this._at0=this._tx===undefined?(isFinite(lc)?Math.min(now,lc):0):now;this._tx=k;}
    return rocCpModel(c,S,lang,now,unit,demo,this._at0||0);
  }
  _says(o){return o.say;}
  _place(bw,bh){this._bx=[bw,bh];this._lk='';this._show(this._o);}
  _show(o){
    const d=this.shadowRoot.querySelector('.d');if(!this._bx||!o)return;d.classList.toggle('on',o.on);if(!o.txt||!o.on)return; // it fades with its words
    const s=rocStQuad(d,rocTvCorners(this._cfg.corners)||ROC_TV_BOX,this._bx[0],this._bx[1]),L=rocCpLines(o.txt,s[0],s[1]),k=L.l.join('\n')+L.s.toFixed(1);if(k===this._lk)return;this._lk=k;
    d.style.fontSize=L.s.toFixed(1)+'px';d.style.setProperty('--c',(parseCssColor(String(this._cfg.color||''))||[96,180,255]).map(Math.round).join());d.textContent='';L.l.forEach(function(x){const e=document.createElement('span');e.textContent=x;d.appendChild(e);});
  }
  _now(o,T,q){return rocKiMove(T,{a:o.on?1:0},['a'],q*2);}
  _draw(g,w,h,m){if(m.a<.01)return;const c=parseCssColor(String(this._cfg.color||''))||[96,180,255];g.save();g.globalCompositeOperation='screen';rocWhBlob(g,c,w/2,h/2,w*.62,h*.95,.3*m.a*m.glow);g.restore();}
  _every(o,T){return T&&T.a!==(o.on?1:0)?50:3000;}
}
[['room-mirror',RoomMirror],['room-rings',RoomRings],['room-chair',RoomChair],['room-caption',RoomCaption]].forEach(function(x){if(!customElements.get(x[0]))customElements.define(x[0],x[1]);ROC_SEE.push(x[0]);});
