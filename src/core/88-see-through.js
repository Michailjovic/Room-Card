// ---- Devices seen through (v8.29.0) ---------------------------------------------------------------------
// What the water heater (89-water-heater.js) and the boiler of the heating (89-boiler.js) have in common: a glass on the photo,
// drawn live on one canvas, with its light falling beside it. `corners`: [[x,y] ×4] in % of the element's box, from the top left
// clockwise, for a device seen at an angle; the whole drawing is then laid into them, like the picture into a TV (87-tv.js).
// A subclass gives `_model` (states → what to show), `_now` (how it moves there), `_draw` and `_every` (ms between two pictures).
const ROC_ST_PAD=[.75,.567]; // how far the light falls beside the glass, in units of the smaller of its width and 0.6 × its height
// the glow of the glass on the wall: an ellipse that is gone before the canvas ends, so that it has no edge on a light wall either
function rocStGlow(g,w,h,cy,c,a){
  if(!(a>0))return;const u=Math.min(w,h*.6),rx=w/2+ROC_ST_PAD[0]*u,ry=Math.min(cy,h-cy)+ROC_ST_PAD[1]*u;
  g.save();g.translate(w/2,cy);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);[[0,1],[.2,.92],[.45,.46],[.7,.13],[.88,.025],[1,0]].forEach(function(s){q.addColorStop(s[0],rocWhCss(c,Math.min(1,a*s[1])));});
  g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();
}
// the small cards of this family, by their tag (8.31.0)
const ROC_SEE=[];
const rocIsSee=function(el){return!!(el&&el.card&&typeof el.card.type==='string'&&ROC_SEE.indexOf(el.card.type.replace(/^custom:/,''))>=0);};
function rocStPc(v,d){const n=rocHcNum(v);return isFinite(n)?Math.max(0,Math.min(100,n)):d;}
// lays an element into four corners in % of a bw × bh box; gives back how large it is, lying flat
function rocStQuad(el,q,bw,bh){
  const p=q.map(function(v){return[v[0]/100*bw,v[1]/100*bh];}),L=function(a,b){return Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);},w=Math.max(4,(L(0,1)+L(3,2))/2),h=Math.max(4,(L(0,3)+L(1,2))/2);
  el.style.width=w.toFixed(1)+'px';el.style.height=h.toFixed(1)+'px';el.style.transform=rocTvMatrix(w,h,p)||'none';return[w,h];
}
class RocSeeThrough extends HTMLElement{
  setConfig(c){
    const n=this.localName;
    if(!c||typeof c!=='object')throw new Error(n+': configuration is missing');
    if(c.corners!==undefined&&!rocTvCorners(c.corners))throw new Error(n+': `corners` are four [x, y] pairs in %, from the top left clockwise');
    this._check(c);this._cfg=c;this._k=null;this._size();this._sync();
  }
  _check(){}
  _now(o,T){return T;} // how what it shows moves to what it is to show; by default at once
  _reach(){return[];} // what is drawn outside the glass, [beside it, above or below it] in px
  _html(){return'';}
  _place(){}
  _show(){}
  set hass(h){this._hass=h;this._sync();}
  get hass(){return this._hass;}
  getCardSize(){return 3;}
  connectedCallback(){
    if(!this._cv){
      const sr=this.attachShadow({mode:'open'});
      sr.innerHTML='<style>:host{display:block;position:relative;aspect-ratio:3/5;pointer-events:none;}.g{position:absolute;left:0;top:0;transform-origin:0 0;}canvas{position:absolute;}</style><div class="g"><canvas role="img"></canvas></div>'+this._html();
      this._g=sr.querySelector('.g');this._cv=sr.querySelector('canvas');
    }
    const self=this;
    if(!this._ro&&typeof ResizeObserver!=='undefined'){this._ro=new ResizeObserver(function(){self._size();});this._ro.observe(this);}
    if(!this._io&&typeof IntersectionObserver!=='undefined'){this._seen=false;this._io=new IntersectionObserver(function(e){self._seen=e[e.length-1].isIntersecting;self._run();});this._io.observe(this);}else if(!this._io)this._seen=true;
    if(!this._vis){this._vis=function(){self._run();};document.addEventListener('visibilitychange',this._vis);}
    this._size();this._sync();
  }
  disconnectedCallback(){
    if(this._ro){this._ro.disconnect();this._ro=null;}if(this._io){this._io.disconnect();this._io=null;}
    if(this._vis){document.removeEventListener('visibilitychange',this._vis);this._vis=null;}
    cancelAnimationFrame(this._raf);this._raf=0;clearTimeout(this._tm);
  }
  // the glass lies flat, as large as it is on the page, and its corners put it into the perspective of the photo
  _size(){
    const bw=this.offsetWidth,bh=this.offsetHeight,c=this._cv;if(!c||!this._cfg||!bw||!bh)return;
    const q=rocTvCorners(this._cfg.corners),p=q&&q.map(function(v){return[v[0]/100*bw,v[1]/100*bh];}),len=function(a,b){return Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);};
    const w=p?Math.max(8,Math.round((len(0,1)+len(3,2))/2)):bw,h=p?Math.max(8,Math.round((len(0,3)+len(1,2))/2)):bh,u=Math.min(w,h*.6);
    let x=ROC_ST_PAD[0]*u,y=ROC_ST_PAD[1]*u;this._reach(w,h).forEach(function(r){x=Math.max(x,r[0]);y=Math.max(y,r[1]);});
    const d=Math.min(3,Math.max(1,(window.devicePixelRatio||1)*(w<160?1.25:1))),W=Math.round((w+2*x)*d),H=Math.round((h+2*y)*d),s=this._g.style;
    s.width=w+'px';s.height=h+'px';s.transform=p&&rocTvMatrix(w,h,p)||'none';
    c.style.cssText='left:'+(-x).toFixed(2)+'px;top:'+(-y).toFixed(2)+'px;width:'+(w+2*x).toFixed(2)+'px;height:'+(h+2*y).toFixed(2)+'px;';
    this._b={w:w,h:h,x:x,y:y,d:d};if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
    this._place(bw,bh);this._font=getComputedStyle(this).fontFamily||'sans-serif';this._paint();this._run();
  }
  _sync(){
    if(!this._cv||!this._cfg||!this._hass||!this.isConnected)return;
    const h=this._hass,o=this._model(h.states||{},rocHcLang(h),Date.now(),h.config&&h.config.unit_system&&h.config.unit_system.temperature,!!h._rocHeat),k=JSON.stringify(o),self=this;
    clearTimeout(this._tm);if(o.until>0)this._tm=setTimeout(function(){self._sync();},Math.max(200,Math.min(36e5,o.until-Date.now()+60))); // what it shows ends by itself (8.31.0)
    if(k===this._k)return;const first=!this._k;this._k=k;this._o=o;if(first||o.na||this._still())this._T=null; // it moves to its new state, except for the first one
    this._cv.setAttribute('aria-label',this._says(o));this._show(o);
    this._paint();this._run();
  }
  _still(){return rocReducedMotion()||this.offsetWidth<40;} // a stamp in the strip stands still
  _paint(){
    const c=this._cv,o=this._o,b=this._b;if(!c||!o||!b||!c.width)return;
    const now=performance.now(),dt=Math.min(.25,(now-(this._at||now))/1000);this._at=now;this._dt=dt;this._T=this._now(o,this._T,1-Math.exp(-dt*.9));
    const m=Object.assign({},o,this._T,{font:this._font}),t=this._still()?3.1:now/1000%3600,g=c.getContext('2d');if(!g)return;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(b.d,0,0,b.d,b.x*b.d,b.y*b.d);
    this._draw(g,b.w,b.h,m,t);
  }
  // pictures only while somebody looks, and no more of them than what goes on needs
  _run(){
    const self=this;if(this._raf)return;
    const go=function(){return self.isConnected&&self._seen&&self._o&&!self._o.na&&!document.hidden&&!self._still();};if(!go())return;
    const step=function(ts){self._raf=0;if(!go())return;if(ts-(self._lt||0)>=self._every(self._o,self._T)){self._lt=ts;self._paint();}self._raf=requestAnimationFrame(step);};
    this._raf=requestAnimationFrame(step);
  }
}
