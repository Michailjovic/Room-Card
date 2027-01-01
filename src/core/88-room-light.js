// ---- A lit surface on the photo (v8.24.0) ----------------------------------------------------------------
// `custom:room-light`, a small card for `elements:` like the TV: the shade or the panel of a lamp, marked on the photo by its
// four corners. While the light is on, the surface is painted in the light's colour, the whiter the brighter, with a very faint
// glow around it. A sign that the light is on, not a picture of what it does to the room; no image to prepare, any lamp fits.
// `entity`: a light, a group or a list · `corners`: [[x,y] ×4] in % of the element's box · `shape: ellipse`: a round lamp
// inside those corners (8.24.1) · `radius`: rounding, `glow`: 0–100
const ROC_RL_TAG='room-light';
// several lights as one: on when any is; the mean brightness of those that are on, the colour of the brightest (pure)
function rocRlState(ids,S,sim){
  const one=function(id){const p=sim&&sim[id],st=S[id];if(p&&(p.drag||Date.now()<p.until))return{x:p.x,rgb:rocLsRgb(p.x,null)};
    const m=st&&st.attributes&&st.attributes.entity_id;
    if(Array.isArray(m)&&m.some(function(i){return S[i]&&!(S[i].attributes&&S[i].attributes.entity_id);}))return rocRlState(m.filter(function(i){return S[i];}),S,sim); // a group: from its lights, so that it is right also while one is under the finger
    const x=rocLsRead(st);return{x:x,rgb:st?lcLightRgb(st):[255,179,92]};};
  const l=ids.map(one).filter(function(o){return o&&o.x.on;});if(!l.length)return{x:{on:false,b:0},rgb:[255,179,92]};
  const top=l.reduce(function(a,o){return o.x.b>a.x.b?o:a;});
  return{x:{on:true,b:l.reduce(function(a,o){return a+o.x.b;},0)/l.length},rgb:top.rgb};
}
// a circle seen in the perspective of the corners q, as a polygon (pure; the same mapping as rocTvMatrix)
function rocRlRound(q,n){
  const x=q.map(function(p){return p[0];}),y=q.map(function(p){return p[1];}),ax=x[1]-x[2],bx=x[3]-x[2],sx=x[0]-x[1]+x[2]-x[3],ay=y[1]-y[2],by=y[3]-y[2],sy=y[0]-y[1]+y[2]-y[3],d=ax*by-bx*ay,g=(sx*by-bx*sy)/d,k=(ax*sy-sx*ay)/d,o=[];
  for(let i=0;i<n;i++){const a=i/n*2*Math.PI,u=.5+.5*Math.cos(a),v=.5+.5*Math.sin(a),w=1+g*u+k*v;o.push([(x[0]+(x[1]-x[0]+g*x[1])*u+(x[3]-x[0]+k*x[3])*v)/w,(y[0]+(y[1]-y[0]+g*y[1])*u+(y[3]-y[0]+k*y[3])*v)/w]);}
  return o;
}
class RoomLight extends HTMLElement{
  static getStubConfig(){return{entity:''};}
  setConfig(c){
    if(!c||typeof c!=='object')throw new Error('room-light: configuration is missing');
    if(c.corners!==undefined&&!rocTvCorners(c.corners))throw new Error('room-light: `corners` are four [x, y] pairs in %, from the top left clockwise');
    this._cfg=c;this._shape();this._sync();
  }
  set hass(h){this._hass=h;this._sync();}
  get hass(){return this._hass;}
  rocSim(p){this._sim=p;this._sync();} // the light strip: what is being set right now
  getCardSize(){return 1;}
  connectedCallback(){
    if(!this._svg){
      const sr=this.attachShadow({mode:'open'});
      sr.innerHTML='<style>:host{display:block;position:relative;aspect-ratio:16/9;pointer-events:none;}svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;}g,polygon{transition:opacity .45s ease;}stop{transition:stop-color .45s ease;}'
        +'.now g,.now polygon,.now stop{transition:none;}@media(prefers-reduced-motion:reduce){g,polygon,stop{transition:none;}}</style>'
        +'<svg aria-hidden="true"><defs><radialGradient id="g" cx=".5" cy=".5" r=".75"><stop offset=".2"/><stop offset="1"/></radialGradient></defs><g opacity="0"><polygon class="w"/></g><polygon class="s" fill="url(#g)" stroke="url(#g)" stroke-linejoin="round" opacity="0"/></svg>';
      this._svg=sr.querySelector('svg');
    }
    if(!this._ro&&typeof ResizeObserver!=='undefined'){const self=this;this._ro=new ResizeObserver(function(){self._shape();});this._ro.observe(this);}
    this._shape();this._sync();
  }
  disconnectedCallback(){if(this._ro){this._ro.disconnect();this._ro=null;}}
  _shape(){
    const w=this.offsetWidth,h=this.offsetHeight,s=this._svg;if(!s||!this._cfg||!w||!h)return;
    const oval=this._cfg.shape==='ellipse',q0=(rocTvCorners(this._cfg.corners)||ROC_TV_BOX).map(function(p){return[p[0]/100*w,p[1]/100*h];}),q=oval?rocRlRound(q0,48):q0,d=Math.max(w,h),mn=Math.min(w,h),r=rocHcNum(this._cfg.radius);
    // the rounding is a round border of the surface's own colour, so the corners move in by half of it
    const rr=oval?0:rocLsClamp(isFinite(r)?r:12,0,50)/100*mn,cx=q.reduce(function(a,p){return a+p[0];},0)/q.length,cy=q.reduce(function(a,p){return a+p[1];},0)/q.length;
    const inn=q.map(function(p){const vx=cx-p[0],vy=cy-p[1];return[p[0]+Math.sign(vx)*Math.min(Math.abs(vx),rr/2),p[1]+Math.sign(vy)*Math.min(Math.abs(vy),rr/2)];}),str=function(l){return l.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' ');};
    s.setAttribute('viewBox','0 0 '+w+' '+h);
    const a=s.querySelector('.s'),b=s.querySelector('.w');a.setAttribute('points',str(inn));a.setAttribute('stroke-width',rr.toFixed(1));b.setAttribute('points',str(q));b.setAttribute('stroke-width',(d*.12).toFixed(1));
    b.parentNode.style.filter='blur('+(d*.18).toFixed(1)+'px)';
  }
  _sync(){
    const s=this._svg;if(!s||!this._cfg||!this._hass||!this.isConnected)return;
    const e=this._cfg.entity,ids=(Array.isArray(e)?e:[e]).filter(Boolean).map(String),sim=this._sim;
    let o=rocRlState(ids,this._hass.states||{},sim);
    if(this._hass._rocLit&&!o.x.on)o={x:{on:true,b:.7},rgb:[255,196,128]}; // the studio shows it
    const b=o.x.b,c=o.rgb.map(Math.round),g=rocHcNum(this._cfg.glow),gl=(isFinite(g)?rocLsClamp(g,0,100):30)/30,mix=function(t){return'rgb('+c.map(function(v){return Math.round(v+(255-v)*t);}).join(',')+')';};
    const key=[o.x.on,b.toFixed(3),c,gl].join('|');if(key===this._k)return;this._k=key;
    s.classList.toggle('now',!!(sim&&Object.keys(sim).some(function(k){return sim[k].drag;})));
    if(o.x.on){const st=s.querySelectorAll('stop');st[0].style.stopColor=mix(.15+.6*b);st[1].style.stopColor=mix(.35*b);const w=s.querySelector('.w');w.setAttribute('fill',mix(0));w.setAttribute('stroke',mix(0));}
    s.querySelector('.s').style.opacity=o.x.on?(.35+.65*Math.sqrt(b)).toFixed(3):'0';
    s.querySelector('g').style.opacity=o.x.on?Math.min(1,(.06+.3*b)*gl).toFixed(3):'0';
  }
}
if(!customElements.get(ROC_RL_TAG))customElements.define(ROC_RL_TAG,RoomLight);
const rocIsLight=function(el){return!!(el&&el.card&&el.card.type==='custom:'+ROC_RL_TAG);};
const rocIsPic=function(el){return rocIsTv(el)||rocIsLight(el)||rocIsHeater(el)||rocIsBoiler(el);}; // part of the picture: it draws beyond its box and a tap on it belongs to the room
