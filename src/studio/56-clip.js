// ---- The visible part of a blind, drawn on the photo (8.20.0) ---------------------------------------
// `clip_path` cuts away what stands in front of a blind or a projection screen on the photo (a sofa,
// heads, a lamp). Here its corners are dragged on the canvas: a corner moves, a point in the middle
// of an edge becomes a new corner, Delete (or a double click) takes one out. Every drag is one
// change and one undo step; the key stays a plain CSS polygon in % of the blind.
const RS_CLIP_FULL=[[0,0],[100,0],[100,100],[0,100]];
function rsClipParse(s){
  const m=/^\s*polygon\(\s*(?:(?:nonzero|evenodd)\s*,)?([^()]*)\)\s*$/i.exec(String(s||''));if(!m)return null;
  const pts=m[1].split(',').map(function(p){const q=p.trim().split(/\s+/);return q.length===2&&q.every(function(x){return/^-?[\d.]+%$/.test(x)||/^0(px)?$/.test(x);})?q.map(parseFloat):null;});
  return pts.length>=3&&pts.every(Boolean)?pts:null;
}
function rsClipStr(pts){const r=function(v){return Math.round(v*10)/10+'%';};return'polygon('+pts.map(function(p){return r(p[0])+' '+r(p[1]);}).join(', ')+')';}
function rsClipIsFull(pts){return pts.length===4&&RS_CLIP_FULL.every(function(c){return pts.some(function(p){return Math.abs(p[0]-c[0])<.05&&Math.abs(p[1]-c[1])<.05;});});}
// 8.21.0: the same tool sets the four corners of a TV (`quad`): no more corners, no fewer, and they may lie anywhere on
// the photo. The element's box is then what the four corners take up.
RocStudio.prototype._clipStart=function(id,quad){
  const self=this;this._cancelPlace();this._clipEnd();
  if(this.mode!=='arrange')this._setMode('arrange');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','clip');svg.setAttribute('role','application');svg.setAttribute('aria-label',this.t(quad?'tv_hint':'clip_hint'));
  this._cutS={id:String(id),type:quad?'element':'blind',quad:!!quad,svg:svg,v:-1,tmp:null,drag:null,wi:this.wi?Object.assign({},this.wi):null};
  // it is only seen while it is down
  if(quad)this.setWhatIf({film:'on'});
  else if(!(this.wi&&this.wi.film))this.setWhatIf({blind:'closed'});
  this._stage.appendChild(svg);
  svg.addEventListener('pointerdown',function(e){
    if(e.button>0)return;e.preventDefault();e.stopPropagation();
    const C=self._cutS,b=self._clipBox();if(!C||!b)return;
    self._clipFocus();
    const pts=self._clipPts(),x=e.clientX-b.sx,y=e.clientY-b.sy,R=C.quad?60:e.pointerType==='touch'?22:13;
    // the nearest corner; between corners, the nearest middle of an edge
    const dist=function(p){return Math.hypot(b.x+p[0]/100*b.w-x,b.y+p[1]/100*b.h-y);},mid=function(p,k){const n=pts[(k+1)%pts.length];return[(p[0]+n[0])/2,(p[1]+n[1])/2];};
    const best=function(l){let m=-1,d=R;l.forEach(function(p,k){const q=dist(p);if(q<=d){d=q;m=k;}});return{k:m,d:d};};
    const c=best(pts),ms=C.quad?[]:pts.map(mid),m=best(ms);let i=c.k;
    if(m.k>=0&&(i<0||m.d<c.d-3)){i=m.k+1;pts.splice(i,0,ms[m.k]);}
    C.v=i;if(i>=0){C.tmp=pts;C.drag=e.pointerId;C.moved=false;try{svg.setPointerCapture(e.pointerId);}catch(_){}}
    self._clipDraw();
  });
  svg.addEventListener('pointermove',function(e){
    const C=self._cutS,b=self._clipBox();if(!C||C.drag!==e.pointerId||!b)return;
    const L=self._clipLimits(b),q=function(v,i){return Math.max(L[i],Math.min(L[i+2],v));};
    C.tmp[C.v]=[q((e.clientX-b.sx-b.x)/b.w*100,0),q((e.clientY-b.sy-b.y)/b.h*100,1)];C.moved=true;self._clipDraw();
  });
  const up=function(e){
    const C=self._cutS;if(!C||C.drag!==e.pointerId)return;
    const pts=C.tmp,ok=C.moved&&e.type==='pointerup';C.drag=null;C.tmp=null;
    if(ok)self._clipSet(pts);else self._clipDraw();
  };
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('dblclick',function(e){e.preventDefault();e.stopPropagation();self._clipDel();});
  // the canvas moves under it (a new config, another frame, a resized window)
  this._cutS.iv=setInterval(function(){
    const C=self._cutS;if(!C)return;
    if(!self.sel||self.sel.type!==C.type||self.sel.id!==C.id){self._clipEnd();return;}
    if(C.drag!=null)return;
    const s=C.svg.getBoundingClientRect();if(Math.abs(s.width-C.sw)>1||Math.abs(s.height-C.sh)>1)self._clipZoom();
    self._clipDraw();
  },150);
  this._applyLayerCss();this._renderSelBar();this._clipZoom();this._clipDraw();
};
// the canvas goes closer, so that the blind fills the stage while its corners are drawn
RocStudio.prototype._clipZoom=function(){
  const C=this._cutS,f=this._fbox;if(!C||!f)return;
  f.style.transform='';
  const b=this._clipBox(),s=C.svg.getBoundingClientRect(),o=f.getBoundingClientRect();C.sw=s.width;C.sh=s.height;if(!b)return;
  const z=Math.max(1,Math.min(5,s.width*(C.quad?.6:.86)/b.w,s.height*(C.quad?.6:.8)/b.h)),ox=o.left-s.left,oy=o.top-s.top;
  f.style.transformOrigin='0 0';
  f.style.transform='translate('+(s.width/2-ox-(b.x+b.w/2-ox)*z).toFixed(1)+'px,'+(s.height/2-oy-(b.y+b.h/2-oy)*z).toFixed(1)+'px) scale('+z.toFixed(3)+')';
};
RocStudio.prototype._clipEnd=function(){
  const C=this._cutS;if(!C)return;
  clearInterval(C.iv);C.svg.remove();this._cutS=null;if(this._fbox)this._fbox.style.transform='';
  this.setWhatIf(null);if(C.wi)this.setWhatIf(C.wi);
  this._applyLayerCss();this._renderSelBar();if(this._sr&&!this._sr.activeElement)this._clipFocus();
};
// the keys (Esc, Delete, Ctrl+Z) have to reach the studio: a button that was just pressed is drawn anew and loses them
RocStudio.prototype._clipFocus=function(){
  try{const a=this._sr.activeElement;if(a)a.blur();const h=this._sr.host;if(!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}catch(_){}
};
// the blind's box on the stage, in screen px
RocStudio.prototype._clipBox=function(){
  const C=this._cutS,sr=this._card&&this._card.shadowRoot;if(!C||!sr)return null;
  const el=C.quad?[...sr.querySelectorAll('.content>.elcont')].find(function(x){return x.getAttribute('data-el')===C.id;}):[...sr.querySelectorAll('[data-gauge]')].find(function(x){return x.getAttribute('data-gauge')==='__bl_'+C.id;});if(!el)return null;
  const r=el.getBoundingClientRect(),s=C.svg.getBoundingClientRect();
  return r.width>0&&r.height>0?{x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height,sx:s.left,sy:s.top}:null;
};
// how far a corner may go, in % of the box: to its edges, a TV's to the edges of the photo
RocStudio.prototype._clipLimits=function(b){
  const C=this._cutS,ct=C&&C.quad&&this._card.shadowRoot.querySelector('.content');if(!ct)return[0,0,100,100];
  const r=ct.getBoundingClientRect();return[(r.left-b.sx-b.x)/b.w*100,(r.top-b.sy-b.y)/b.h*100,(r.right-b.sx-b.x)/b.w*100,(r.bottom-b.sy-b.y)/b.h*100];
};
RocStudio.prototype._clipPts=function(){
  const C=this._cutS,f=C&&this._findItem(C.type,C.id);
  if(C&&C.quad&&!C.tmp){const q=f&&f.item.card&&f.item.card.corners;return(Array.isArray(q)&&q.length===4&&q.every(function(p){return Array.isArray(p)&&p.length===2;})?q:RS_CLIP_FULL).map(function(p){return p.map(Number);});}
  return(C&&C.tmp)||(rsClipParse(f&&f.item.clip_path)||RS_CLIP_FULL).map(function(p){return p.slice();});
};
// four corners → the element's box around them (in % of the photo) and the corners in it (pure)
function rsQuadBox(pts,b,ct){
  const p=pts.map(function(q){return[(b.x+q[0]/100*b.w-ct.x)/ct.w*100,(b.y+q[1]/100*b.h-ct.y)/ct.h*100];}),R=function(v,k){return Math.round(v*k)/k;};
  const xs=p.map(function(q){return q[0];}),ys=p.map(function(q){return q[1];}),l=Math.min.apply(null,xs),t=Math.min.apply(null,ys),w=Math.max.apply(null,xs)-l,h=Math.max.apply(null,ys)-t;
  if(!(w>.5&&h>.5))return null;
  return{pos:{top:R(t,100)+'%',left:R(l,100)+'%',width:R(w,100)+'%',height:R(h,100)+'%'},corners:p.map(function(q){return[R((q[0]-l)/w*100,10),R((q[1]-t)/h*100,10)];})};
}
// round without a fold: a TV seen from anywhere is a convex quadrangle (pure)
function rsQuadOk(q){return q.every(function(p,i){const a=q[(i+1)%4],b=q[(i+2)%4];return(a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0])>1;});}
RocStudio.prototype._quadSet=function(pts){
  const C=this._cutS,b=this._clipBox(),r=this._card.shadowRoot.querySelector('.content').getBoundingClientRect(),tg=this._propsTarget();
  const n=b&&rsQuadOk(pts)?rsQuadBox(pts,b,{x:r.left-b.sx,y:r.top-b.sy,w:r.width,h:r.height}):null;
  if(!n||tg.kind!=='element'||tg.type!=='element'||tg.id!==C.id){this._clipDraw();return;} // a fold: the corner goes back
  const pr=this.I.profile(this.work,this._vp().w,this._vp().h);
  this._propsSet(tg,function(it){
    // a position of its own for this orientation is changed there
    const own=it[pr]&&['top','left','width','height'].some(function(k){return it[pr][k]!==undefined;}),o=own?it[pr]:it;
    Object.assign(o,n.pos);if(!own)delete it.bottom;
    it.card=Object.assign({},it.card);if(rsClipIsFull(n.corners))delete it.card.corners;else it.card.corners=n.corners;
  },'corners#'+Date.now());
  this._syncProps(true);this._clipDraw();
};
RocStudio.prototype._clipSet=function(pts){
  if(this._cutS.quad){this._quadSet(pts);return;}
  const f=this._findItem('blind',this._cutS.id);if(!f)return;
  const tg=this._propsTarget(),v=rsClipIsFull(pts)?undefined:rsClipStr(pts);
  if(tg.kind!=='element'||tg.type!=='blind')return;
  this._propsSet(tg,function(it){if(v===undefined)delete it.clip_path;else it.clip_path=v;},'clip_path#'+Date.now()); // each drag undoes by itself
  this._syncProps(true);this._clipDraw();
};
RocStudio.prototype._clipDel=function(){
  const C=this._cutS;if(!C||C.v<0||C.quad)return;
  const pts=this._clipPts();if(pts.length<=3||C.v>=pts.length)return;
  pts.splice(C.v,1);C.v=-1;this._clipSet(pts);
};
RocStudio.prototype._clipAll=function(){if(this._cutS){this._cutS.v=-1;this._clipSet(RS_CLIP_FULL.map(function(p){return p.slice();}));this._clipFocus();}};
// the TV: `card` as a form (45-props.js)
RocStudio.prototype._clipDraw=function(){
  const C=this._cutS;if(!C)return;
  const b=this._clipBox();if(!b){C.svg.innerHTML='';C.sig='';return;}
  const pts=this._clipPts(),r=function(v){return Math.round(v*10)/10;},P=pts.map(function(p){return[r(b.x+p[0]/100*b.w),r(b.y+p[1]/100*b.h)];});
  const sig=rsJ([P,C.v,r(b.x),r(b.y),r(b.w),r(b.h)]);if(sig===C.sig)return;C.sig=sig;
  let s=C.quad?'<polygon class="pg" points="'+P.map(function(p){return p.join(',');}).join(' ')+'"/>':'<rect x="'+r(b.x)+'" y="'+r(b.y)+'" width="'+r(b.w)+'" height="'+r(b.h)+'" class="bx"/><polygon class="pg" points="'+P.map(function(p){return p.join(',');}).join(' ')+'"/>';
  if(!C.quad)P.forEach(function(p,i){const n=P[(i+1)%P.length];if(Math.hypot(n[0]-p[0],n[1]-p[1])>34)s+='<circle class="md" cx="'+r((p[0]+n[0])/2)+'" cy="'+r((p[1]+n[1])/2)+'" r="4"/>';});
  P.forEach(function(p,i){s+='<circle class="vx'+(C.v===i?' on':'')+'" cx="'+p[0]+'" cy="'+p[1]+'" r="6.5"/>';});
  C.svg.innerHTML=s;
};
