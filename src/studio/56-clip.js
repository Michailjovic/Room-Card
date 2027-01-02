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
// 8.29.0: and of the glass of a boiler; with key `display`, of the boiler's own display, in % of the box, which then stays as it is.
RocStudio.prototype._clipStart=function(id,quad,key){
  const self=this;this._cancelPlace();this._clipEnd();this._zoomEnd();
  if(this.mode!=='arrange')this._setMode('arrange');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','clip'+(quad?' q':''));svg.setAttribute('role','application');
  const q0=quad&&(this._findItem('element',id)||{}).item,rl=!!q0&&rsIsRl(q0),see=!!q0&&!!rsSee(q0),k0=quad?key==='display'?(rsSee(q0)&&rsSee(q0).dkey)||'display':'corners':null,hint=!quad?'clip_hint':k0==='window'?'se_window_hint':k0==='floor'?'se_floor_hint':k0==='display'?'bo_disp_hint':see?'bo_hint':rl?'rl_hint':'tv_hint';svg.setAttribute('aria-label',this.t(hint));
  this._cutS={id:String(id),type:quad||this.sel&&this.sel.type==='element'&&this.sel.id===String(id)?'element':'blind',rl:rl,quad:!!quad,key:k0,hint:hint,svg:svg,v:-1,tmp:null,drag:null,wi:this.wi?Object.assign({},this.wi):null};
  // it is only seen while it is down
  if(rl)this.setWhatIf({lit:'on'});else if(see)this.setWhatIf({heat:'on'});else if(quad)this.setWhatIf({film:'on'});
  else if(this._cutS.type==='element'){const e=(this._findItem('element',id)||{}).item;if(e&&rsSee(e))this.setWhatIf({heat:'on'});else if(e&&rsIsWx(e))this.setWhatIf({blind:'open'});} // 8.34.0: any element may be cut
  else if(!(this.wi&&this.wi.film))this.setWhatIf({blind:'closed'});
  this._stage.appendChild(svg);
  svg.addEventListener('pointerdown',function(e){
    if(e.button>0)return;e.preventDefault();e.stopPropagation();
    const C=self._cutS,b=self._clipBox();if(!C||!b)return;
    self._clipFocus();
    const pts=self._clipPts(),x=e.clientX-b.sx,y=e.clientY-b.sy,R=C.quad?60:e.pointerType==='touch'?22:13;
    if(C.quad){self._quadDown(e,b,pts,x,y);return;}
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
    if(C.grab){self._quadMove(e,b);return;}
    const L=self._clipLimits(b),q=function(v,i){return Math.max(L[i],Math.min(L[i+2],v));};
    C.tmp[C.v]=[q((e.clientX-b.sx-b.x)/b.w*100,0),q((e.clientY-b.sy-b.y)/b.h*100,1)];C.moved=true;self._clipDraw();
  });
  const up=function(e){
    const C=self._cutS;if(!C||C.drag!==e.pointerId)return;
    const pts=C.tmp,ok=C.moved&&e.type==='pointerup',G=C.grab;C.drag=null;C.tmp=null;C.grab=null;
    if(ok&&G&&G.spot)self._spotSet(G.spot,G.at);else if(ok)self._clipSet(pts,!!(G&&G.all));else self._clipDraw();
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
// 8.30.0: four corners are more than four corners: inside them the whole picture is moved, an edge is moved by its middle, and the
// thermometer and the fan of a water heater by theirs. What is held: a corner (C.v), or C.grab {all | edge | spot}.
RocStudio.prototype._quadDown=function(e,b,pts,x,y){
  const C=this._cutS,N=e.pointerType==='touch'?26:15,px=function(p){return[b.x+p[0]/100*b.w,b.y+p[1]/100*b.h];},P=pts.map(px),D=function(p){return Math.hypot(p[0]-x,p[1]-y);};
  const near=function(l,r){let m=-1,d=r;l.forEach(function(p,k){const q=D(p);if(q<=d){d=q;m=k;}});return{k:m,d:d};};
  const c=near(P,N),m=near(P.map(function(p,k){const n=P[(k+1)%4];return[(p[0]+n[0])/2,(p[1]+n[1])/2];}),N),S=this._spots(pts),s=near(S.map(function(o){return px(o.at);}),N);
  const inside=P.every(function(p,i){const a=P[(i+1)%4];return(a[0]-p[0])*(y-p[1])-(a[1]-p[1])*(x-p[0])>0;});
  C.v=-1;C.grab=null;
  if(c.k>=0&&c.d<=m.d&&c.d<=s.d)C.v=c.k;else if(s.k>=0&&s.d<=m.d)C.grab={spot:S[s.k].k,at:S[s.k].at};else if(m.k>=0)C.grab={edge:m.k};else if(inside)C.grab={all:true};
  else C.v=near(P,60).k;
  if(C.v>=0||C.grab){C.tmp=pts;if(C.grab)Object.assign(C.grab,{x:x,y:y,p:pts.map(function(p){return p.slice();}),s:C.grab.at});C.drag=e.pointerId;C.moved=false;try{C.svg.setPointerCapture(e.pointerId);}catch(_){}}
  this._clipDraw();
};
RocStudio.prototype._quadMove=function(e,b){
  const C=this._cutS,G=C.grab,L=this._clipLimits(b);let dx=(e.clientX-b.sx-G.x)/b.w*100,dy=(e.clientY-b.sy-G.y)/b.h*100;
  const keep=function(l){dx=Math.max.apply(null,l.map(function(p){return L[0]-p[0];}).concat(Math.min.apply(null,l.map(function(p){return L[2]-p[0];}).concat(dx))));dy=Math.max.apply(null,l.map(function(p){return L[1]-p[1];}).concat(Math.min.apply(null,l.map(function(p){return L[3]-p[1];}).concat(dy))));};
  C.moved=true;
  if(G.spot){G.at=[G.s[0]+dx,G.s[1]+dy];this._clipDraw();return;}
  let l=[0,1,2,3];
  if(G.edge>=0){ // only across itself: the size changes, the slant stays
    l=[G.edge,(G.edge+1)%4];const p=G.p[l[0]],q=G.p[l[1]],nx=-(q[1]-p[1])*b.h,ny=(q[0]-p[0])*b.w,n=nx*nx+ny*ny||1,t=(dx*b.w*nx+dy*b.h*ny)/n;dx=t*nx/b.w;dy=t*ny/b.h;
  }
  keep(l.map(function(i){return G.p[i];}));
  C.tmp=G.p.map(function(p,i){return l.indexOf(i)<0?p.slice():[p[0]+dx,p[1]+dy];});this._clipDraw();
};
// the thermometer and the fan of a water heater, where they lie in % of the box
RocStudio.prototype._spots=function(pts){
  const C=this._cutS,f=C&&C.key==='corners'&&this._findItem(C.type,C.id),D=f&&rsSee(f.item),c=D&&D.spots?f.item.card:null,H=c&&rsQuadH(pts);if(!H)return[];
  return D.spots.filter(function(k){return Array.isArray(c[k])&&c[k].length===3;}).map(function(k){
    const s=c[k].map(Number),at=C.grab&&C.grab.spot===k&&C.tmp?C.grab.at:H.to(s[0]/100,s[1]/100);return{k:k,at:at,r:s[2]/100*(Math.hypot(pts[1][0]-pts[0][0],0)+Math.hypot(pts[2][0]-pts[3][0],0))/2};});
};
RocStudio.prototype._spotSet=function(k,at){
  const C=this._cutS,tg=this._propsTarget(),H=rsQuadH(this._clipPts());if(!H||tg.kind!=='element'||tg.type!=='element'||tg.id!==C.id)return;
  const p=H.back(at[0],at[1]).map(function(v){return Math.round(v*1000)/10;});
  this._propsSet(tg,function(it){it.card=Object.assign({},it.card);it.card[k]=[p[0],p[1],it.card[k][2]];},k+'#'+Date.now());this._syncProps(true);this._clipDraw();
};
// The canvas goes closer (8.21.0; for any element since 8.22.0): `b`, a box on the stage in screen px, ends in its middle
// and takes up at most kx of its width and ky of its height — 1 to 5 times closer. Returns how many times.
RocStudio.prototype._closer=function(b,kx,ky){
  const f=this._fbox,s=this._stage.getBoundingClientRect(),o=f.getBoundingClientRect();
  const z=Math.max(1,Math.min(5,s.width*kx/b.w,s.height*ky/b.h)),ox=o.left-s.left,oy=o.top-s.top;
  f.style.transformOrigin='0 0';
  f.style.transform='translate('+(s.width/2-ox-(b.x+b.w/2-ox)*z).toFixed(1)+'px,'+(s.height/2-oy-(b.y+b.h/2-oy)*z).toFixed(1)+'px) scale('+z.toFixed(3)+')';
  return z;
};
RocStudio.prototype._clipZoom=function(){
  const C=this._cutS;if(!C||!this._fbox)return;
  this._fbox.style.transform='';
  const b=this._clipBox(),s=C.svg.getBoundingClientRect();C.sw=s.width;C.sh=s.height;if(!b)return;
  this._closer(b,C.quad?.6:.86,C.quad?.6:.8);
};
// ---- closer to the selected element (8.22.0) ----
// It stays while the element is selected, also while it is moved and resized; the grid it snaps to gets finer with it.
RocStudio.prototype._zoomStart=function(){
  const s=this.sel;if(!s||this.multi.length||!RS_TYPES[s.type]||!RS_TYPES[s.type].canvas)return;
  if(this.mode!=='arrange')this._setMode('arrange');
  this._zoomEnd();
  const f=this._findItem(s.type,s.id);
  this._zoom={type:s.type,id:s.id,room:this.roomIdx,z:1,wi:this.wi?Object.assign({},this.wi):null,own:false};
  if(f&&rsIsWx(f.item)){this._zoom.own=true;this.setWhatIf({blind:'open',film:undefined});} // a window is seen only behind an open blind
  // an element that was hidden (a window behind a blind) is drawn with the card's next update
  const self=this,Z=this._zoom;let n=0;
  const go=function(){if(self._zoom!==Z||!self._card)return;if(self._zoomFit())return;if(++n<8)setTimeout(go,90);else{self._zoomEnd();self._renderSelBar();}};
  go();this._renderSelBar();
};
RocStudio.prototype._zoomFit=function(){
  const Z=this._zoom,card=this._card,ct=card&&card.shadowRoot&&card.shadowRoot.querySelector('.content');if(!Z||!ct||typeof card._rocBox!=='function')return false;
  this._fbox.style.transform='';
  const p=card._rocBox(Z.type,Z.id),c=ct.getBoundingClientRect(),s=this._stage.getBoundingClientRect();if(!p||!(p.w>0&&p.h>0))return false;
  Z.z=this._closer({x:c.left-s.left+p.l/100*c.width,y:c.top-s.top+p.t/100*c.height,w:p.w/100*c.width,h:p.h/100*c.height},.6,.6);
  card._rocZoom=Z.z;this._applyLayerCss();return true;
};
// from close up: handles of their own size, and only the element itself takes the pointer — what lies over it (a rolled up
// screen over a window) is out of the way
RocStudio.prototype._zoomCss=function(){
  const Z=this._zoom,k=(1/(Z.z*(this._scale||1))).toFixed(3),at={zone:'data-z',icon:'data-ico',label:'data-lbl',gauge:'data-gauge',blind:'data-gauge',element:'data-el',vacuum_widget:'data-vw'}[Z.type];
  const q=at?'.content ['+at+'="'+((Z.type==='blind'?'__bl_':'')+Z.id).replace(/["\\]/g,'\\$&')+'"]':'';
  return'.content .roc-rh{zoom:'+k+';}.content *{outline-width:calc(2px*'+k+')!important;}'+(q?'.content *{pointer-events:none!important;}'+q+','+q+' .roc-rh{pointer-events:auto!important;}':'');
};
RocStudio.prototype._zoomEnd=function(){
  const Z=this._zoom;if(!Z)return;this._zoom=null;
  this._fbox.style.transform='';if(this._card)this._card._rocZoom=1;
  if(Z.own){this.setWhatIf(null);if(Z.wi)this.setWhatIf(Z.wi);}
  this._applyLayerCss();
};
// another element, another room, several of them: back to the whole picture
RocStudio.prototype._zoomKeep=function(){
  const Z=this._zoom,s=this.sel;if(Z&&(!s||s.type!==Z.type||s.id!==Z.id||this.multi.length||this.roomIdx!==Z.room||this.mode!=='arrange'))this._zoomEnd();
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
  const el=C.type==='element'?[...sr.querySelectorAll('.content>.elcont')].find(function(x){return x.getAttribute('data-el')===C.id;}):[...sr.querySelectorAll('[data-gauge]')].find(function(x){return x.getAttribute('data-gauge')==='__bl_'+C.id;});if(!el)return null;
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
  if(C&&C.quad&&!C.tmp){const q=f&&f.item.card&&f.item.card[C.key];return(Array.isArray(q)&&q.length===4&&q.every(function(p){return Array.isArray(p)&&p.length===2;})?q:C.key!=='corners'?(rsSee(f.item)&&rsSee(f.item).display)||[[25,108],[75,108],[75,128],[25,128]]:RS_CLIP_FULL).map(function(p){return p.map(Number);});}
  return(C&&C.tmp)||(rsClipParse(f&&f.item.clip_path)||RS_CLIP_FULL).map(function(p){return p.slice();});
};
// four corners → the element's box around them (in % of the photo) and the corners in it (pure)
function rsQuadBox(pts,b,ct){
  const p=pts.map(function(q){return[(b.x+q[0]/100*b.w-ct.x)/ct.w*100,(b.y+q[1]/100*b.h-ct.y)/ct.h*100];}),R=function(v,k){return Math.round(v*k)/k;};
  const xs=p.map(function(q){return q[0];}),ys=p.map(function(q){return q[1];}),l=Math.min.apply(null,xs),t=Math.min.apply(null,ys),w=Math.max.apply(null,xs)-l,h=Math.max.apply(null,ys)-t;
  if(!(w>.5&&h>.5))return null;
  return{pos:{top:R(t,100)+'%',left:R(l,100)+'%',width:R(w,100)+'%',height:R(h,100)+'%'},corners:p.map(function(q){return[R((q[0]-l)/w*100,10),R((q[1]-t)/h*100,10)];})};
}
// points in % of a box, as they are in % of the box around pts (pure)
function rsQuadIn(d,pts){
  const X=pts.map(function(p){return p[0];}),Y=pts.map(function(p){return p[1];}),l=Math.min.apply(null,X),t=Math.min.apply(null,Y),w=Math.max.apply(null,X)-l,h=Math.max.apply(null,Y)-t;
  return w>0&&h>0?d.map(function(p){return[Math.round((p[0]-l)/w*1000)/10,Math.round((p[1]-t)/h*1000)/10];}):null;
}
// round without a fold: a TV seen from anywhere is a convex quadrangle (pure)
// where a point of the flat picture (0–1, 0–1) lies in the corners q, and back (pure, 8.30.0)
function rsQuadH(q){
  const x0=q[0][0],y0=q[0][1],x1=q[1][0],y1=q[1][1],x2=q[2][0],y2=q[2][1],x3=q[3][0],y3=q[3][1],ax=x1-x2,bx=x3-x2,sx=x0-x1+x2-x3,ay=y1-y2,by=y3-y2,sy=y0-y1+y2-y3,d=ax*by-bx*ay;if(!d)return null;
  const g=(sx*by-bx*sy)/d,k=(ax*sy-sx*ay)/d,a=x1-x0+g*x1,b=x3-x0+k*x3,c=x0,e=y1-y0+g*y1,f=y3-y0+k*y3,i=y0;
  return{to:function(u,v){const w=g*u+k*v+1;return[(a*u+b*v+c)/w,(e*u+f*v+i)/w];},
    back:function(x,y){const A=a-g*x,B=b-k*x,E=e-g*y,F=f-k*y,D=A*F-B*E;return[((x-c)*F-B*(y-i))/D,(A*(y-i)-(x-c)*E)/D];}};
}
// the thermometer and the fan of a water heater ([x, y, r] in % of the glass) when its corners go from q to p: they stay where they
// are on the photo. w, h: the box both are in, px (pure)
function rsQuadSpot(s,q,p,w,h){
  const A=rsQuadH(q),B=rsQuadH(p),L=function(c){const l=function(i,j){return Math.hypot((c[i][0]-c[j][0])*w,(c[i][1]-c[j][1])*h);};return(l(0,1)+l(3,2))/2;};if(!A||!B||!(L(p)>0))return s;
  const a=A.to(s[0]/100,s[1]/100),b=B.back(a[0],a[1]),R=function(v){return Math.round(v*10)/10;};return[R(b[0]*100),R(b[1]*100),R(Math.max(.5,s[2]*L(q)/L(p)))];
}
function rsQuadOk(q){return q.every(function(p,i){const a=q[(i+1)%4],b=q[(i+2)%4];return(a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0])>1;});}
RocStudio.prototype._quadSet=function(pts,all){
  const C=this._cutS,b=this._clipBox(),r=this._card.shadowRoot.querySelector('.content').getBoundingClientRect(),tg=this._propsTarget();
  const n=b&&rsQuadOk(pts)?rsQuadBox(pts,b,{x:r.left-b.sx,y:r.top-b.sy,w:r.width,h:r.height}):null;
  if(!n||tg.kind!=='element'||tg.type!=='element'||tg.id!==C.id){this._clipDraw();return;} // a fold: the corner goes back
  if(C.key==='display'||C.key==='floor'||C.key==='window'){const q=pts.map(function(p){return p.map(function(v){return Math.round(v*10)/10;});});this._propsSet(tg,function(it){it.card=Object.assign({},it.card,{[C.key]:q});},'display#'+Date.now());this._syncProps(true);this._clipDraw();return;}
  const q0=this._clipPts();
  const pr=this.I.profile(this.work,this._vp().w,this._vp().h);
  this._propsSet(tg,function(it){
    // a position of its own for this orientation is changed there
    const own=it[pr]&&['top','left','width','height'].some(function(k){return it[pr][k]!==undefined;}),o=own?it[pr]:it;
    Object.assign(o,n.pos);if(!own)delete it.bottom;
    it.card=Object.assign({},it.card);
    // the display, the thermometer and the fan stay where they are on the photo; only what is moved as a whole takes them along
    if(!all&&rsSee(it))(rsSee(it).spots||[]).forEach(function(k){if(Array.isArray(it.card[k])&&it.card[k].length===3)it.card[k]=rsQuadSpot(it.card[k].map(Number),q0,pts,b.w,b.h);});
    ['display','floor','window'].forEach(function(k){if(!all&&Array.isArray(it.card[k])){const d=rsQuadIn(it.card[k],pts);if(d)it.card[k]=d;}});
    if(rsClipIsFull(n.corners))delete it.card.corners;else it.card.corners=n.corners;
  },'corners#'+Date.now());
  this._syncProps(true);this._clipDraw();
};
RocStudio.prototype._clipSet=function(pts,all){
  if(this._cutS.quad){this._quadSet(pts,all);return;}
  const ty=this._cutS.type,f=this._findItem(ty,this._cutS.id);if(!f)return;
  const tg=this._propsTarget(),v=rsClipIsFull(pts)?undefined:rsClipStr(pts);
  if(tg.kind!=='element'||tg.type!==ty)return;
  this._propsSet(tg,function(it){if(v===undefined)delete it.clip_path;else it.clip_path=v;},'clip_path#'+Date.now()); // each drag undoes by itself
  this._syncProps(true);this._clipDraw();
};
RocStudio.prototype._clipDel=function(){
  const C=this._cutS;if(!C||C.v<0||C.quad)return;
  const pts=this._clipPts();if(pts.length<=3||C.v>=pts.length)return;
  pts.splice(C.v,1);C.v=-1;this._clipSet(pts);
};
RocStudio.prototype._clipAll=function(){
  if(this._cutS&&(this._cutS.key==='display'||this._cutS.key==='floor'||this._cutS.key==='window')){const kk=this._cutS.key,see=rsSee((this._findItem('element',this._cutS.id)||{}).item);const tg=this._propsTarget();this._clipEnd();this._propsSet(tg,function(it){it.card=Object.assign({},it.card);if(see&&see.display&&kk!=='window')it.card[kk]=false;else delete it.card[kk];},'display#'+Date.now());this._syncProps(true);return;}
  if(this._cutS){this._cutS.v=-1;this._clipSet(RS_CLIP_FULL.map(function(p){return p.slice();}));this._clipFocus();}};
// the TV: `card` as a form (45-props.js)
RocStudio.prototype._clipDraw=function(){
  const C=this._cutS;if(!C)return;
  const b=this._clipBox();if(!b){C.svg.innerHTML='';C.sig='';return;}
  const pts=this._clipPts(),r=function(v){return Math.round(v*10)/10;},P=pts.map(function(p){return[r(b.x+p[0]/100*b.w),r(b.y+p[1]/100*b.h)];});
  const S=C.quad?this._spots(pts):[];
  const sig=rsJ([P,C.v,S,r(b.x),r(b.y),r(b.w),r(b.h)]);if(sig===C.sig)return;C.sig=sig;
  let s=C.quad?'<polygon class="pg" points="'+P.map(function(p){return p.join(',');}).join(' ')+'"/>':'<rect x="'+r(b.x)+'" y="'+r(b.y)+'" width="'+r(b.w)+'" height="'+r(b.h)+'" class="bx"/><polygon class="pg" points="'+P.map(function(p){return p.join(',');}).join(' ')+'"/>';
  S.forEach(function(o){s+='<circle class="sp" data-sp="'+o.k+'" cx="'+r(b.x+o.at[0]/100*b.w)+'" cy="'+r(b.y+o.at[1]/100*b.h)+'" r="'+r(Math.max(8,o.r/100*b.w))+'"/>';});
  P.forEach(function(p,i){const n=P[(i+1)%P.length];if(Math.hypot(n[0]-p[0],n[1]-p[1])>34)s+='<circle class="md" cx="'+r((p[0]+n[0])/2)+'" cy="'+r((p[1]+n[1])/2)+'" r="4"/>';});
  P.forEach(function(p,i){s+='<circle class="vx'+(C.v===i?' on':'')+'" cx="'+p[0]+'" cy="'+p[1]+'" r="6.5"/>';});
  C.svg.innerHTML=s;
};
