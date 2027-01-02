// ---- A TV on the photo (v8.21.0) ----------------------------------------------------------------------
// `custom:room-tv-screen`, a small card of its own that goes into `elements:` like the weather window: what the TV
// plays, on the TV of the photo. The TV hardly ever faces the camera, so the picture is laid into its four corners with a
// perspective (matrix3d), not cut or slanted. `player`: the picture of what plays, one source or a list · `when`: the TV is on, and without a
// picture the drawn film runs (86-film.js) · `corners`: [[x,y] ×4] in % of the element's box, from the top left clockwise.
// `off_timer` (8.33.0): the timer that turns the TV off – the picture grows dark as it runs out, with a thin line of what is left.
const ROC_TV_TAG='room-tv-screen';
const ROC_TV_BOX=[[0,0],[100,0],[100,100],[0,100]];
// four corners that make a picture: numbers, and going round without a fold (pure)
function rocTvCorners(c){
  if(!Array.isArray(c)||c.length!==4)return null;
  const q=c.map(function(p){return Array.isArray(p)&&p.length===2?p.map(function(v){return parseFloat(v);}):[NaN,NaN];});
  if(!q.every(function(p){return isFinite(p[0])&&isFinite(p[1]);}))return null;
  return q.every(function(p,i){const a=q[(i+1)%4],b=q[(i+2)%4];return(a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0])>1;})?q:null;
}
// the CSS matrix that lays a w × h picture into the corners q, in px (pure)
function rocTvMatrix(w,h,q){
  const x0=q[0][0],y0=q[0][1],x1=q[1][0],y1=q[1][1],x2=q[2][0],y2=q[2][1],x3=q[3][0],y3=q[3][1];
  const ax=x1-x2,bx=x3-x2,sx=x0-x1+x2-x3,ay=y1-y2,by=y3-y2,sy=y0-y1+y2-y3,d=ax*by-bx*ay;if(!d)return null;
  const g=(sx*by-bx*sy)/d,k=(ax*sy-sx*ay)/d,n=function(v){return+v.toFixed(8);};
  return'matrix3d('+[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+k*x3)/h,(y3-y0+k*y3)/h,0,k/h,0,0,1,0,x0,y0,0,1].map(n).join(',')+')';
}
// does the TV run, and with which picture: a picture always does; without one `when`, or the player's own state (pure)
function rocTvState(c,S){
  const art=rocFmArt(c,S);
  const on=c.when!==undefined?evalCond(c.when,S):rocFmSrc(c).some(function(id){return!!S[id]&&/^(on|playing|paused|buffering|idle)$/.test(S[id].state);});
  return{on:!!art||on,art:art};
}
// what is left before the TV turns itself off (pure): {left, all} in ms, null when no timer runs. `after`: how long the TV still
// stays on once the timer is over (s), e.g. a warning; that time counts only while nothing plays. The soonest of several counts.
function rocTvHms(v){const p=String(v==null?'':v).split(':').map(parseFloat);return p.length===3&&p.every(isFinite)?((p[0]*60+p[1])*60+p[2])*1000:NaN;}
function rocTvTimers(c){return(Array.isArray(c&&c.off_timer)?c.off_timer:[c&&c.off_timer]).map(function(q){return typeof q==='string'?{entity:q}:q;}).filter(function(q){return q&&typeof q==='object'&&typeof q.entity==='string'&&q.entity;});}
function rocTvOff(c,S,now){
  let o=null;
  rocTvTimers(c).forEach(function(q){
    const s=S[q.entity],a=s&&s.attributes||{},x=rocHcNum(q.after)>0?rocHcNum(q.after)*1000:0,d=rocTvHms(a.duration);let l=NaN;if(!s)return;
    if(s.state==='active')l=Date.parse(a.finishes_at)-now+x;else if(s.state==='paused')l=rocTvHms(a.remaining)+x;
    else if(x&&s.state==='idle'&&a.last_transition==='finished'){
      const ids=rocFmSrc(c).slice();rocCondIds(c.when,function(e){ids.push(e);});
      if(!ids.some(function(i){return/^media_player\./.test(i)&&S[i]&&S[i].state==='playing';}))l=Date.parse(s.last_changed)+x-now;}
    if(isFinite(l)&&l>0&&!(o&&o.left<=l))o={left:l,all:Math.max(l,(isFinite(d)?d:0)+x),run:s.state!=='paused'};});
  return o;
}
// how dark it is: a long timer shows only in its last ten minutes (pure)
function rocTvDark(o){const a=Math.min(o.all,6e5),p=1-Math.min(1,o.left/a);return Math.round(.8*p*1000)/1000;}
class RoomTvScreen extends HTMLElement{
  static getStubConfig(){return{player:''};}
  setConfig(c){
    if(!c||typeof c!=='object')throw new Error('room-tv-screen: configuration is missing');
    if(c.corners!==undefined&&!rocTvCorners(c.corners))throw new Error('room-tv-screen: `corners` are four [x, y] pairs in %, from the top left clockwise');
    if(c.off_timer!==undefined&&!rocTvTimers(c).length)throw new Error('room-tv-screen: `off_timer` is a timer, or a list of them');
    this._cfg=c;this._shape();this._sync();
  }
  set hass(h){this._hass=h;this._sync();} // called on every state change in the house: rocFmDrive leaves early
  get hass(){return this._hass;}
  getCardSize(){return 3;}
  connectedCallback(){
    if(!this._scr){
      const sr=this.attachShadow({mode:'open'});
      sr.innerHTML='<style>:host{display:block;position:relative;aspect-ratio:16/9;pointer-events:none;}'+ROC_FILM_CSS
        +'.scr{position:absolute;left:0;top:0;transform-origin:0 0;}.scr .roc-film{inset:0;}.scr .roc-film-p{top:0;height:100%;aspect-ratio:auto;max-height:none;}'
        +'.scr .roc-film:not(.full) .roc-film-p{top:13%;height:74%;}.roc-film-s::before{inset:-55%!important;}.off{position:absolute;inset:0;z-index:3;opacity:0;background:rgba(0,0,0,var(--dk,0));transition:background-color 1s linear,opacity .8s;}.off.on{opacity:1;}.off i{position:absolute;left:6%;right:6%;bottom:5.5%;height:max(2px,1.2%);border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;opacity:var(--b,0);transition:opacity 1.2s;}.off i::before{content:"";position:absolute;inset:0;border-radius:9px;background:rgba(255,255,255,.44);transform:scaleX(var(--p,1));transform-origin:0 50%;transition:transform 1s linear;}@media(prefers-reduced-motion:reduce){.off,.off i::before{transition:none;}}</style><div class="scr"><div class="off"><i></i></div></div>'; // the drawn film is wider than a TV: bars, as on a real one
      this._scr=sr.querySelector('.scr');this._scr._rocTv=true;this._off=this._scr.querySelector('.off');
    }
    if(!this._ro&&typeof ResizeObserver!=='undefined'){const self=this;this._ro=new ResizeObserver(function(){self._shape();});this._ro.observe(this);}
    this._shape();this._sync();
  }
  disconnectedCallback(){clearTimeout(this._ot);this._ot=0;if(this._ro){this._ro.disconnect();this._ro=null;}}
  // the picture as large as the TV is on the page, laid into its corners
  _shape(){
    const w=this.offsetWidth,h=this.offsetHeight,s=this._scr;if(!s||!this._cfg||!w||!h)return;
    const q=(rocTvCorners(this._cfg.corners)||ROC_TV_BOX).map(function(p){return[p[0]/100*w,p[1]/100*h];}),len=function(a,b){return Math.hypot(q[a][0]-q[b][0],q[a][1]-q[b][1]);};
    const W=Math.max(16,Math.round(Math.max(len(0,1),len(3,2),len(0,3)*16/9,len(1,2)*16/9))),H=Math.round(W*9/16);
    s.style.width=W+'px';s.style.height=H+'px';s.style.transform=rocTvMatrix(W,H,q)||'none';
    const xs=q.map(function(p){return p[0];}),ys=q.map(function(p){return p[1];}),x=Math.min.apply(null,xs),y=Math.min.apply(null,ys);
    this._lit='left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px;width:'+(Math.max.apply(null,xs)-x).toFixed(1)+'px;height:'+(Math.max.apply(null,ys)-y).toFixed(1)+'px;';
    const f=s._rocFilm;if(f)this._light(f);
  }
  _light(f){
    const fm=f.spill.style.getPropertyValue('--fm'),fma=f.spill.style.getPropertyValue('--fma');
    f.spill.style.cssText=(this._lit||'')+rocFmLight(this._cfg);
    if(fm)f.spill.style.setProperty('--fm',fm);if(fma)f.spill.style.setProperty('--fma',fma);f.spill.style.opacity=this._dk?(1-this._dk).toFixed(3):'';
  }
  // the time left before it turns itself off, once a second while a timer runs
  _dark(on){
    const self=this,now=Date.now(),demo=this._hass._rocOff,o=on&&this._off?(demo?{left:42e4-(now-demo)*40%42e4,all:42e4,run:true}:rocTvOff(this._cfg,this._hass.states||{},now)):null;clearTimeout(this._ot);this._ot=0;if(!this._off)return;
    const d=o?rocTvDark(o):0,s=this._off.style;this._off.classList.toggle('on',!!o);if(o){s.setProperty('--dk',String(d));s.setProperty('--p',(o.left/o.all).toFixed(4));s.setProperty('--b',o.all-o.left>15000?'1':'0');} // a short pause shows nothing
    if(d!==(this._dk||0)){this._dk=d;const f=this._scr._rocFilm;if(f)f.spill.style.opacity=d?(1-d).toFixed(3):'';}
    if(o&&o.run)this._ot=setTimeout(function(){if(self.isConnected)self._dark(rocTvState(self._cfg,self._hass.states||{}).on||!!self._hass._rocFilm);},Math.min(demo?250:1000,Math.max(60,o.left+30)));
  }
  _sync(){
    if(!this._scr||!this._cfg||!this._hass||!this.isConnected)return;
    const self=this,o=rocTvState(this._cfg,this._hass.states||{});
    rocFmDrive(this._scr,this._cfg,o.on||!!this._hass._rocFilm,o.art,function(){return rocReducedMotion()||self.offsetWidth<40;}, // _rocFilm: the studio shows it
      function(){self._sync();},function(f){self._scr.appendChild(f.box);self.shadowRoot.insertBefore(f.spill,self._scr);self._light(f);});
    this._dark(o.on||!!this._hass._rocFilm);
  }
}
if(!customElements.get(ROC_TV_TAG))customElements.define(ROC_TV_TAG,RoomTvScreen);
const rocIsTv=function(el){return!!(el&&el.card&&el.card.type==='custom:'+ROC_TV_TAG);};
