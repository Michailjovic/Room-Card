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
RocStudio.prototype._clipStart=function(id){
  const self=this;this._cancelPlace();this._clipEnd();
  if(this.mode!=='arrange')this._setMode('arrange');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','clip');svg.setAttribute('role','application');svg.setAttribute('aria-label',this.t('clip_hint'));
  this._cutS={id:String(id),svg:svg,v:-1,tmp:null,drag:null,wi:this.wi?Object.assign({},this.wi):null};
  // it is only seen while it is down
  if(!(this.wi&&this.wi.film))this.setWhatIf({blind:'closed'});
  this._stage.appendChild(svg);
  svg.addEventListener('pointerdown',function(e){
    if(e.button>0)return;e.preventDefault();e.stopPropagation();
    const C=self._cutS,b=self._clipBox();if(!C||!b)return;
    try{const a=self._sr.activeElement;if(a)a.blur();const h=self._sr.host;if(!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}catch(_){}
    const pts=self._clipPts(),x=e.clientX-b.sx,y=e.clientY-b.sy,R=e.pointerType==='touch'?22:13;
    // the nearest corner; between corners, the nearest middle of an edge
    const dist=function(p){return Math.hypot(b.x+p[0]/100*b.w-x,b.y+p[1]/100*b.h-y);},mid=function(p,k){const n=pts[(k+1)%pts.length];return[(p[0]+n[0])/2,(p[1]+n[1])/2];};
    const best=function(l){let m=-1,d=R;l.forEach(function(p,k){const q=dist(p);if(q<=d){d=q;m=k;}});return{k:m,d:d};};
    const c=best(pts),ms=pts.map(mid),m=best(ms);let i=c.k;
    if(m.k>=0&&(i<0||m.d<c.d-3)){i=m.k+1;pts.splice(i,0,ms[m.k]);}
    C.v=i;if(i>=0){C.tmp=pts;C.drag=e.pointerId;C.moved=false;try{svg.setPointerCapture(e.pointerId);}catch(_){}}
    self._clipDraw();
  });
  svg.addEventListener('pointermove',function(e){
    const C=self._cutS,b=self._clipBox();if(!C||C.drag!==e.pointerId||!b)return;
    const q=function(v){return Math.max(0,Math.min(100,v));};
    C.tmp[C.v]=[q((e.clientX-b.sx-b.x)/b.w*100),q((e.clientY-b.sy-b.y)/b.h*100)];C.moved=true;self._clipDraw();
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
    if(!self.sel||self.sel.type!=='blind'||self.sel.id!==C.id){self._clipEnd();return;}
    if(C.drag!=null)return;
    const s=C.svg.getBoundingClientRect();if(Math.abs(s.width-C.sw)>1||Math.abs(s.height-C.sh)>1)self._clipZoom();
    self._clipDraw();
  },150);
  this._renderSelBar();this._clipZoom();this._clipDraw();
};
// the canvas goes closer, so that the blind fills the stage while its corners are drawn
RocStudio.prototype._clipZoom=function(){
  const C=this._cutS,f=this._fbox;if(!C||!f)return;
  f.style.transform='';
  const b=this._clipBox(),s=C.svg.getBoundingClientRect(),o=f.getBoundingClientRect();C.sw=s.width;C.sh=s.height;if(!b)return;
  const z=Math.max(1,Math.min(5,s.width*.86/b.w,s.height*.8/b.h)),ox=o.left-s.left,oy=o.top-s.top;
  f.style.transformOrigin='0 0';
  f.style.transform='translate('+(s.width/2-ox-(b.x+b.w/2-ox)*z).toFixed(1)+'px,'+(s.height/2-oy-(b.y+b.h/2-oy)*z).toFixed(1)+'px) scale('+z.toFixed(3)+')';
};
RocStudio.prototype._clipEnd=function(){
  const C=this._cutS;if(!C)return;
  clearInterval(C.iv);C.svg.remove();this._cutS=null;if(this._fbox)this._fbox.style.transform='';
  this.setWhatIf(null);if(C.wi)this.setWhatIf(C.wi);
  this._renderSelBar();
};
// the blind's box on the stage, in screen px
RocStudio.prototype._clipBox=function(){
  const C=this._cutS,sr=this._card&&this._card.shadowRoot;if(!C||!sr)return null;
  const el=[...sr.querySelectorAll('[data-gauge]')].find(function(x){return x.getAttribute('data-gauge')==='__bl_'+C.id;});if(!el)return null;
  const r=el.getBoundingClientRect(),s=C.svg.getBoundingClientRect();
  return r.width>0&&r.height>0?{x:r.left-s.left,y:r.top-s.top,w:r.width,h:r.height,sx:s.left,sy:s.top}:null;
};
RocStudio.prototype._clipPts=function(){
  const C=this._cutS,f=C&&this._findItem('blind',C.id);
  return(C&&C.tmp)||(rsClipParse(f&&f.item.clip_path)||RS_CLIP_FULL).map(function(p){return p.slice();});
};
RocStudio.prototype._clipSet=function(pts){
  const f=this._findItem('blind',this._cutS.id);if(!f)return;
  const tg=this._propsTarget(),v=rsClipIsFull(pts)?undefined:rsClipStr(pts);
  if(tg.kind!=='element'||tg.type!=='blind')return;
  this._propsSet(tg,function(it){if(v===undefined)delete it.clip_path;else it.clip_path=v;},'clip_path#'+Date.now()); // each drag undoes by itself
  this._syncProps(true);this._clipDraw();
};
RocStudio.prototype._clipDel=function(){
  const C=this._cutS;if(!C||C.v<0)return;
  const pts=this._clipPts();if(pts.length<=3||C.v>=pts.length)return;
  pts.splice(C.v,1);C.v=-1;this._clipSet(pts);
};
RocStudio.prototype._clipAll=function(){if(this._cutS){this._cutS.v=-1;this._clipSet(RS_CLIP_FULL.map(function(p){return p.slice();}));}};
RocStudio.prototype._clipDraw=function(){
  const C=this._cutS;if(!C)return;
  const b=this._clipBox();if(!b){C.svg.innerHTML='';C.sig='';return;}
  const pts=this._clipPts(),r=function(v){return Math.round(v*10)/10;},P=pts.map(function(p){return[r(b.x+p[0]/100*b.w),r(b.y+p[1]/100*b.h)];});
  const sig=rsJ([P,C.v,r(b.x),r(b.y),r(b.w),r(b.h)]);if(sig===C.sig)return;C.sig=sig;
  let s='<rect x="'+r(b.x)+'" y="'+r(b.y)+'" width="'+r(b.w)+'" height="'+r(b.h)+'" class="bx"/><polygon class="pg" points="'+P.map(function(p){return p.join(',');}).join(' ')+'"/>';
  P.forEach(function(p,i){const n=P[(i+1)%P.length];if(Math.hypot(n[0]-p[0],n[1]-p[1])>34)s+='<circle class="md" cx="'+r((p[0]+n[0])/2)+'" cy="'+r((p[1]+n[1])/2)+'" r="4"/>';});
  P.forEach(function(p,i){s+='<circle class="vx'+(C.v===i?' on':'')+'" cx="'+p[0]+'" cy="'+p[1]+'" r="6.5"/>';});
  C.svg.innerHTML=s;
};
