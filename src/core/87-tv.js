// ---- A TV on the photo (v8.21.0) ----------------------------------------------------------------------
// `custom:room-tv-screen`, a small card of its own that goes into `elements:` like the weather window: what the TV
// plays, on the TV of the photo. The TV hardly ever faces the camera, so the picture is laid into its four corners with a
// perspective (matrix3d), not cut or slanted. `player`: the picture of what plays, one source or a list · `when`: the TV is on, and without a
// picture the drawn film runs (86-film.js) · `corners`: [[x,y] ×4] in % of the element's box, from the top left clockwise.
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
class RoomTvScreen extends HTMLElement{
  static getStubConfig(){return{player:''};}
  setConfig(c){
    if(!c||typeof c!=='object')throw new Error('room-tv-screen: configuration is missing');
    if(c.corners!==undefined&&!rocTvCorners(c.corners))throw new Error('room-tv-screen: `corners` are four [x, y] pairs in %, from the top left clockwise');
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
        +'.scr .roc-film:not(.full) .roc-film-p{top:13%;height:74%;}.roc-film-s::before{inset:-55%!important;}</style><div class="scr"></div>'; // the drawn film is wider than a TV: bars, as on a real one
      this._scr=sr.querySelector('.scr');this._scr._rocTv=true;
    }
    if(!this._ro&&typeof ResizeObserver!=='undefined'){const self=this;this._ro=new ResizeObserver(function(){self._shape();});this._ro.observe(this);}
    this._shape();this._sync();
  }
  disconnectedCallback(){if(this._ro){this._ro.disconnect();this._ro=null;}}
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
    if(fm)f.spill.style.setProperty('--fm',fm);if(fma)f.spill.style.setProperty('--fma',fma);
  }
  _sync(){
    if(!this._scr||!this._cfg||!this._hass||!this.isConnected)return;
    const self=this,o=rocTvState(this._cfg,this._hass.states||{});
    rocFmDrive(this._scr,this._cfg,o.on||!!this._hass._rocFilm,o.art,function(){return rocReducedMotion()||self.offsetWidth<40;}, // _rocFilm: the studio shows it
      function(){self._sync();},function(f){self._scr.appendChild(f.box);self.shadowRoot.insertBefore(f.spill,self._scr);self._light(f);});
  }
}
if(!customElements.get(ROC_TV_TAG))customElements.define(ROC_TV_TAG,RoomTvScreen);
const rocIsTv=function(el){return!!(el&&el.card&&el.card.type==='custom:'+ROC_TV_TAG);};
