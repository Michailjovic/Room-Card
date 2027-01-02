// ---- The bathroom on the photo (v8.34.0) ------------------------------------------------------------------
// Three more small cards for `elements:`, drawn and fitted like the rest of the family (88-see-through.js):
// `custom:room-fog`         a mirror that fogs up with the humidity, and the humidity written in it with a finger
// `custom:room-shower`      water, steam and how long it has been running; a shower is found in the humidity alone
// `custom:room-toothbrush`  two minutes counted down while somebody brushes, for one toothbrush or several
const ROC_BA_STR={en:{fog:'the mirror is fogged, {n}',shower:'the shower runs, {n} min',steam:'steam in the shower',min:'min',brush:'brushing',left:'{t} left',done:'done',hard:'too much pressure'},
  cs:{fog:'zrcadlo je zamlžené, {n}',shower:'sprcha běží {n} min',steam:'ve sprše je pára',min:'min',brush:'čistí se zuby',left:'zbývá {t}',done:'hotovo',hard:'moc velký tlak'}};
function rocBaT(lang){return ROC_BA_STR[lang]||ROC_BA_STR.en;}
function rocBaHum(c,S){const s=c.humidity?S[c.humidity]:null;return rocWhGone(s)?NaN:rocHcNum(s.state);}
// how much of it there is, 0 – 1: nothing under `from`, all of it over `to`
function rocBaLevel(h,c){const a=rocHcNum(c.from)>=0?rocHcNum(c.from):60,b=rocHcNum(c.to)>a?rocHcNum(c.to):a+22;return isFinite(h)?Math.round(Math.max(0,Math.min(1,(h-a)/(b-a)))*40)/40:0;}

// drops and steam need numbers that have nothing to do with their neighbour's
function rocBaRnd(n){let a=(n*2654435761)>>>0;return function(){a=(a+1831565813)>>>0;let t=Math.imul(a^a>>>15,a|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}

// ---- the mirror ----
// numbers as a finger writes them: each a few strokes in a box 1 wide and 1.6 high
const ROC_FG_GL={0:[[[.5,.05],[.12,.35],[.1,1.1],[.45,1.55],[.85,1.2],[.9,.45],[.55,.04]]],1:[[[.25,.4],[.6,.05],[.56,1.55]]],2:[[[.12,.4],[.4,.05],[.82,.25],[.75,.75],[.1,1.52],[.92,1.5]]],3:[[[.15,.15],[.6,.05],[.85,.4],[.42,.74],[.9,1.1],[.6,1.52],[.1,1.42]]],4:[[[.62,.05],[.1,1.02],[.95,1]],[[.7,.62],[.66,1.58]]],
  5:[[[.85,.08],[.22,.1],[.18,.72],[.66,.66],[.92,1.08],[.62,1.52],[.1,1.44]]],6:[[[.75,.06],[.25,.6],[.12,1.2],[.5,1.55],[.88,1.2],[.55,.82],[.16,1.1]]],7:[[[.1,.1],[.9,.08],[.38,1.56]]],8:[[[.55,.72],[.18,.4],[.5,.05],[.82,.36],[.5,.74],[.12,1.15],[.5,1.55],[.9,1.16],[.52,.72]]],9:[[[.84,.5],[.45,.82],[.14,.45],[.48,.06],[.85,.38],[.78,1.05],[.5,1.56]]],'%':[[[.95,.1],[.12,1.5]],[[.28,.1],[.08,.34],[.3,.56],[.46,.3],[.28,.1]],[[.82,1.02],[.62,1.28],[.84,1.5],[1.02,1.24],[.82,1.02]]]};
function rocFgWrite(g,txt,cx,cy,H,lw){
  const u=H/1.6,l=String(txt).split(''),adv=function(c){return c===' '?.34:c==='%'?1.3:1.22;},W=l.reduce(function(a,c){return a+adv(c);},0)*u;let x=cx-W/2;
  g.lineCap='round';g.lineJoin='round';g.lineWidth=lw;
  l.forEach(function(c,i){(ROC_FG_GL[c]||[]).forEach(function(s){const p=s.map(function(q){return[x+q[0]*u,cy-H/2+q[1]*u+(i%2?.03:-.02)*u];});g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let k=1;k<p.length-1;k++)g.quadraticCurveTo(p[k][0],p[k][1],(p[k][0]+p[k+1][0])/2,(p[k][1]+p[k+1][1])/2);g.lineTo(p[p.length-1][0],p[p.length-1][1]);g.stroke();});x+=adv(c)*u;});
}
function rocFgModel(c,S,lang,now,unit,demo){
  const h=demo?[72,91][Math.floor(now/5000)%2]:rocBaHum(c,S),a=demo?.9:rocBaLevel(h,c),t=Math.round(h)+(lang==='en'?'%':' %'),l=c.light?[].concat(c.light).some(function(e){return S[e]&&S[e].state==='on';}):false;
  return{na:a<=0,a:a,txt:a>.3&&c.number!==false?String(Math.round(h)):'',lit:l,until:demo?(Math.floor(now/5000)+1)*5000:0,say:a>0?rocBaT(lang).fog.replace('{n}',t):''};
}
class RoomFog extends RocSeeThrough{
  _check(c){if(c.number!==undefined&&typeof c.number!=='boolean'&&!rocWhSpot(c.number))throw new Error('room-fog: `number` is [x, y, height] in %, or false');}
  static getStubConfig(h){const s=(h&&h.states)||{};return{humidity:Object.keys(s).filter(function(i){return/^sensor\./.test(i)&&(s[i].attributes||{}).device_class==='humidity'&&/bath|koup/.test(i);}).sort()[0]||''};}
  _model(S,lang,now,unit,demo){return rocFgModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _now(o,T,q){const k=Math.min(1,q*.55);if(!T)return{f:o.a,l:o.lit?1:0};const d=o.a-T.f,e=(o.lit?1:0)-T.l;T.f=Math.abs(d)<.004?o.a:T.f+d*k;T.l=Math.abs(e)<.01?(o.lit?1:0):T.l+e*Math.min(1,q*3);return T;} // it comes and goes slowly
  _draw(g,w,h,m,t){
    const f=m.f;if(f<.01)return;const css=rocWhCss,mix=rocWhMix,c=mix([116,132,156],[206,216,230],m.l),C=this._fc=this._fc||document.createElement('canvas'),d=this._b.d,W=Math.max(1,Math.round(w*d)),H=Math.max(1,Math.round(h*d));if(C.width!==W||C.height!==H){C.width=W;C.height=H;}
    const x=C.getContext('2d');if(!x)return;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);x.setTransform(d,0,0,d,0,0);
    // thicker at the top, where the warm air goes, and never quite even
    const q=x.createLinearGradient(0,0,0,h),e=function(v){return Math.max(0,Math.min(1,v));};q.addColorStop(0,css(c,.8*e(f*1.5)));q.addColorStop(.5,css(c,.74*e(f*1.25-.05)));q.addColorStop(1,css(mix(c,[255,255,255],.1),.66*e(f*1.2-.18)));x.fillStyle=q;x.fillRect(0,0,w,h);
    for(let i=0;i<16;i++){const R=rocBaRnd(i*3+5),p=t*.02+i;rocWhBlob(x,mix(c,[255,255,255],.3),w*(R()*1.1-.05)+Math.sin(p)*w*.02,h*R(),w*(.12+.2*R()),h*(.14+.22*R()),.16*f);}
    x.globalCompositeOperation='destination-out';
    const a=Math.max(0,Math.min(1,(f-.3)*3));
    if(m.txt&&a>0){const P=rocWhSpot(this._cfg.number)||[50,50,36],Z=P[2]/100*h,px=P[0]/100*w,py=P[1]/100*h,tx=m.txt+' %',lw=Z*.115;[[2.1,.25],[1.35,.5],[1,1]].forEach(function(k){x.strokeStyle='rgba(0,0,0,'+(k[1]*.82*a).toFixed(3)+')';rocFgWrite(x,tx,px,py,Z,lw*k[0]);});
      // a drop that runs down from where the finger was
      for(let i=0;i<4;i++){const R=rocBaRnd(i+41),X=px+Z*2*(R()-.5),L=Z*(.3+.5*R())*Math.min(1,f*1.1),y=py+Z*(.44+.08*R());x.strokeStyle='rgba(0,0,0,'+(.5*a).toFixed(3)+')';x.lineWidth=lw*.34;x.beginPath();x.moveTo(X,y);x.quadraticCurveTo(X+w*.004,y+L*.5,X,y+L);x.stroke();}}
    g.save();g.setTransform(1,0,0,1,this._b.x*d,this._b.y*d);g.drawImage(C,0,0);g.restore();
  }
  _every(o,T){return T&&(Math.abs(T.f-o.a)>.004)?60:400;}
}

// ---- the shower ----
// a shower in the humidity (pure). rows: [[ms, %]] of the last two hours. It starts where the humidity leaves its lowest point of the
// last ten minutes for good, and ends at its peak, once it has fallen again. → {from, to} with `to` 0 while it runs, or null
function rocShFind(rows,now,rise,fall){
  const R=(rows||[]).filter(function(p){return isFinite(p[1])&&p[0]<=now;});let o=null,pk=null,q=[],at=0; // q: indexes whose values only grow, the lowest first
  for(let i=0;i<R.length;i++){
    const p=R[i];
    if(o&&!o.to){if(p[1]>pk[1])pk=p;if(pk[1]-p[1]>=fall||p[0]-o.from>54e5){o.to=pk[0];q=[i];at=i;}continue;}
    while(q.length&&R[q[q.length-1]][1]>=p[1])q.pop();q.push(i);while(R[q[0]][0]<p[0]-6e5)q.shift();
    const l=R[q[0]][1];if(p[1]-l<rise)continue;
    let k=i;while(k>at&&R[k][1]>l+2)k--;o={from:R[k][0],to:0};pk=p;
  }
  return o;
}
function rocShModel(c,S,lang,now,unit,demo,found,since){
  const T=rocBaT(lang),h=demo?88:rocBaHum(c,S);let run=false,from=0;
  if(demo){run=Math.floor(now/8000)%4<3;from=now-6*6e4;}
  else if(c.when!==undefined){run=!!evalCond(c.when,S);from=since||now;}
  else{run=!!found&&!found.to&&now-found.from<54e5;from=found?found.from:0;}
  const st=Math.max(run?.45:0,rocBaLevel(h,c)),n=Math.max(1,Math.round((now-from)/6e4));
  return{na:!run&&st<=0,run:run,steam:st,txt:run?n+' '+T.min:'',until:run?(demo?(Math.floor(now/8000)+1)*8000:from+(Math.round((now-from)/6e4)+.5)*6e4):0,glow:rocStPc(c.glow,50)/50,say:run?T.shower.replace('{n}',n):st>0?T.steam:''};
}
const ROC_SH_HEAD=[50,10,46];
class RoomShower extends RocSeeThrough{
  static getStubConfig(h){return RoomFog.getStubConfig(h);}
  _check(c){if(c.display!==undefined&&c.display!==false&&!rocTvCorners(c.display))throw new Error('room-shower: `display` are four [x, y] pairs in %, from the top left clockwise');if(c.head!==undefined&&!rocWhSpot(c.head))throw new Error('room-shower: `head` is [x, y, width] in %');}
  _html(){return'<style>.d{'+ROC_KI_TXT+'font-weight:700;border-radius:.15em;background:rgba(4,12,20,.9);text-shadow:0 0 .4em rgb(var(--c));}</style><div class="d" aria-hidden="true"></div>';}
  // what the sensor said in the last two hours: read once, then kept as it goes on
  _model(S,lang,now,unit,demo){
    const c=this._cfg,h=rocBaHum(c,S),id=c.humidity,self=this;
    if(c.when===undefined&&id&&isFinite(h)){
      if(this._rid!==id){this._rid=id;this._rows=[];if(this._hass&&typeof this._hass.callWS==='function'){let p;try{p=Promise.resolve(this._hass.callWS({type:'history/history_during_period',start_time:new Date(now-72e5).toISOString(),end_time:new Date(now).toISOString(),entity_ids:[id],minimal_response:true,no_attributes:true,significant_changes_only:false}));}catch(_){p=Promise.reject(_);}
        p.then(function(r){if(self._rid!==id)return;const l=(r&&r[id]||[]).map(function(x){return[rocAnMs(x.lu!==undefined?x.lu:x.lc!==undefined?x.lc:x.last_changed),rocHcNum(x.s!==undefined?x.s:x.state)];}).filter(function(x){return isFinite(x[0])&&isFinite(x[1]);}),e=l.length?l[l.length-1][0]:0;self._rows=l.concat(self._rows.filter(function(x){return x[0]>e;}));self._fd=0;self._sync();}).catch(function(){});}}
      const L=this._rows,z=L[L.length-1];if(!z||z[1]!==h){L.push([now,h]);this._fd=0;}while(L.length&&L[0][0]<now-72e5)L.shift();
      if(!this._fd){this._fd=1;this._f=rocShFind(L,now,rocHcNum(c.rise)>0?rocHcNum(c.rise):8,rocHcNum(c.fall)>0?rocHcNum(c.fall):4);} // only when there is a new value
    }
    if(c.when!==undefined){const on=!!evalCond(c.when,S);if(on&&!this._on0)this._on0=now;if(!on)this._on0=0;}
    return rocShModel(c,S,lang,now,unit,demo,c.when===undefined?this._f:null,this._on0);
  }
  _says(o){return o.say;}
  _place(bw,bh){this._bx=[bw,bh];this._show(this._o);}
  _show(o){const c=this._cfg.display;if(this._bx)rocKiText(this.shadowRoot.querySelector('.d'),c?rocTvCorners(c):null,this._bx[0],this._bx[1],o&&o.txt,[110,205,255],.5);}
  _now(o,T,q){return rocKiMove(T,{w:o.run?1:0,s:o.steam},['w','s'],q*1.1);}
  _draw(g,w,h,m,t){
    const css=rocWhCss,H=rocWhSpot(this._cfg.head)||ROC_SH_HEAD,x0=H[0]/100*w,y0=H[1]/100*h,a=H[2]/100*w,fl=h*.95,u=Math.min(w,h*.5);if(m.w<.01&&m.s<.01)return;
    g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.globalCompositeOperation='screen';
    if(m.w>.01){ // the water: each drop a short streak, faster the lower it is
      for(let i=0;i<90;i++){const R=rocBaRnd(i*3+11),s=.9+.5*R(),p=(t*s+R())%1,y=y0+(fl-y0)*Math.pow(p,1.35),l=(fl-y0)*(.025+.05*p),k=(R()-.5)*(1+.18*p),x=x0+k*a;g.strokeStyle=css([206,230,255],m.w*(.16+.4*R())*Math.min(1,p*9)*Math.min(1,(1-p)*8));g.lineWidth=Math.max(.6,u*(.004+.005*R()));g.beginPath();g.moveTo(x,y);g.lineTo(x+k*a*.01,Math.min(fl,y+l));g.stroke();}
      for(let i=0;i<14;i++){const R=rocBaRnd(i+301),p=(t*1.9+R())%1,x=x0+(R()-.5)*a*1.1;g.strokeStyle=css([200,226,255],.5*m.w*(1-p));g.lineWidth=Math.max(.5,u*.005);g.beginPath();g.ellipse(x,fl,u*.05*p,u*.014*p,0,0,7);g.stroke();}
      rocWhBlob(g,[170,205,245],x0,fl,a*.8,h*.045,.4*m.w*m.glow);}
    if(m.s>.01){for(let i=0;i<20;i++){const R=rocBaRnd(i*5+77),v=.035+.03*R(),p=(t*v+R())%1,x=w*(.08+.84*R())+Math.sin(t*.25+i)*w*.06,y=h*(1.02-1.05*p),r=u*(.24+.3*R());rocWhBlob(g,[214,224,238],x,y,r,r*.8,.16*m.s*Math.pow(Math.sin(Math.PI*p),.8));}}
    g.restore();
  }
  _every(o,T){return o.run||T&&T.w>.01?45:T&&T.s>.01?90:3000;}
}

// ---- the toothbrush ----
const ROC_TB_ON=/^(on|running|brushing|active|initializing|selection_menu)$/i,ROC_TB_COL=[[89,230,176],[120,190,255],[255,176,92],[206,150,255]];
function rocTbList(c){return(Array.isArray(c&&c.brushes)?c.brushes:[c&&c.brushes||c&&c.entity]).map(function(q){return typeof q==='string'?{entity:q}:q;}).filter(function(q){return q&&typeof q.entity==='string'&&q.entity;}).slice(0,4);}
// mem: {entity: [picked up, last seen in the hand]}: a brush changes its state more than once while it is in the hand, and drops out for
// a moment; only the charger, or 20 s of something else, end it (pure but for mem)
function rocTbModel(c,S,lang,now,unit,demo,mem){
  const T=rocBaT(lang),all=(rocHcNum(c.seconds)>0?rocHcNum(c.seconds):120)*1000,after=6000,n=Math.max(1,Math.min(12,Math.round(rocHcNum(c.sectors)>0?rocHcNum(c.sectors):4)));let o=null;
  rocTbList(c).forEach(function(q,i){
    const s=S[q.entity],re=Array.isArray(q.active)?function(v){return q.active.map(String).indexOf(v)>=0;}:function(v){return ROC_TB_ON.test(v);},on=!!s&&re(String(s.state));
    let M=mem[q.entity];if(!on){if(M&&s&&(s.state==='charging'||s.state==='off'||now-M[1]>2e4))delete mem[q.entity];return;}
    if(!M){const l=Date.parse(s.last_changed||'');M=mem[q.entity]=[isFinite(l)&&l<=now?l:now,now];}M[1]=now;
    const e=now-M[0];if(e<all+after&&(!o||e<o.e))o={e:e,q:q,i:i};});
  if(demo)o={e:now%128000,q:rocTbList(c)[0]||{},i:0};
  if(!o)return{na:true,on:false,say:''};
  const d=o.e>=all,left=Math.max(0,Math.ceil((all-o.e)/1000)),ps=o.q.pressure?S[o.q.pressure]:null,hard=!demo&&!d&&!!ps&&/^(high|on|too_high|hard)$/i.test(ps.state),tx=Math.floor(left/60)+':'+('0'+left%60).slice(-2);
  return{na:false,on:true,done:d,hard:hard,p:Math.round(Math.min(1,o.e/all)*1000)/1000,txt:d?'':tx,n:n,name:String(o.q.name||''),c:(o.q.color&&parseCssColor(String(o.q.color)))||ROC_TB_COL[o.i],until:now+(d?Math.max(200,all+after-o.e):1000-o.e%1000+20),glow:rocStPc(c.glow,50)/50,say:(o.q.name?o.q.name+': ':'')+(d?T.done:hard?T.hard:T.brush+', '+T.left.replace('{t}',tx))};
}
class RoomToothbrush extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{},k=Object.keys(s),b=k.filter(function(i){return/^(sensor|binary_sensor)\./.test(i)&&/toothbrush|io_series|oral_?b|sonicare|smart_series|genius/.test(i)&&/^(charging|idle|running|selection_menu|off|on|initializing)$/.test(s[i].state);}).sort();if(!b.length)return{brushes:[]};
    return{brushes:b.slice(0,2).map(function(e){const p=e+'_pressure',o={entity:e};if(s[p])o.pressure=p;return o;})};}
  _check(c){if(c.cup!==undefined&&c.cup!==false&&!rocWhSpot(c.cup))throw new Error('room-toothbrush: `cup` is [x, y, radius] in %');}
  _reach(w,h){const k=rocWhSpot(this._cfg&&this._cfg.cup);if(!k)return[];const x=k[0]/100*w,y=k[1]/100*h,r=k[2]/100*w*2;return[[Math.max(0,x+r-w,r-x),Math.max(0,y+r-h,r-y)]];}
  _model(S,lang,now,unit,demo){this._mem=this._mem||{};return rocTbModel(this._cfg,S,lang,now,unit,demo,this._mem);}
  _says(o){return o.say;}
  _now(o,T,q){const a=o.on?1:0;if(!T)return{a:a,pp:o.p||0,k:o};const d=a-T.a;T.a=Math.abs(d)<.01?a:T.a+d*Math.min(1,q*4);if(o.on){T.k=o;T.pp=o.p<T.pp?o.p:T.pp+(o.p-T.pp)*Math.min(1,q*4);}return T;}
  _draw(g,w,h,m,t){
    const a=m.a,o=m.k;if(a<.01||!o||!o.on)return;const css=rocWhCss,mix=rocWhMix,x=w/2,y=h/2,R=Math.min(w,h)*.38,lw=R*.2,red=[255,92,78],c=o.hard?red:o.c,pu=o.hard?.7+.3*Math.sin(t*9):o.done?.8+.2*Math.sin(t*5):1,K=rocWhSpot(this._cfg.cup);
    g.save();if(K){g.globalCompositeOperation='screen';const kx=K[0]/100*w,ky=K[1]/100*h,r=K[2]/100*w;rocWhBlob(g,c,kx,ky,r*1.9,r*1.9,.55*a*pu*o.glow);g.globalCompositeOperation='source-over';}
    const q=g.createRadialGradient(x,y,R*.6,x,y,R*1.34);q.addColorStop(0,css([8,14,24],.66*a));q.addColorStop(.78,css([8,14,24],.5*a));q.addColorStop(1,css([8,14,24],0));g.fillStyle=q;g.fillRect(0,0,w,h);
    g.globalCompositeOperation='screen';rocWhBlob(g,c,x,y,R*1.5,R*1.5,.3*a*pu*o.glow);g.globalCompositeOperation='source-over';
    const n=o.n,gap=n>1?.1:0,part=6.2832/n;g.lineCap='round';g.lineWidth=lw;
    for(let i=0;i<n;i++){const s=-Math.PI/2+i*part+gap*1.3,e=-Math.PI/2+(i+1)*part-gap*1.3,f=Math.max(0,Math.min(1,m.pp*n-i));g.strokeStyle=css([150,166,190],.24*a);g.beginPath();g.arc(x,y,R,s,e);g.stroke();if(f>.02){g.strokeStyle=css(mix(c,[255,255,255],.14),.96*a*pu);g.beginPath();g.arc(x,y,R,s,s+(e-s)*f);g.stroke();}}
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=css(mix(c,[255,255,255],.85),a);
    if(o.done){g.lineWidth=R*.13;g.strokeStyle=css(mix(c,[255,255,255],.6),a);g.beginPath();g.moveTo(x-R*.32,y+R*.02);g.lineTo(x-R*.07,y+R*.27);g.lineTo(x+R*.36,y-R*.25);g.stroke();}
    else{g.font='700 '+(R*.56).toFixed(1)+'px '+m.font;g.fillText(o.txt,x,y+(o.name?-R*.06:R*.04));if(o.name){g.font='500 '+(R*.25).toFixed(1)+'px '+m.font;g.fillStyle=css(mix(c,[255,255,255],.6),.85*a);g.fillText(o.name,x,y+R*.4,R*1.3);}}
    g.restore();
  }
  _every(o,T){return o.on?(o.hard||o.done?50:120):T&&T.a>.01?50:3000;}
}
[['room-fog',RoomFog],['room-shower',RoomShower],['room-toothbrush',RoomToothbrush]].forEach(function(x){if(!customElements.get(x[0]))customElements.define(x[0],x[1]);ROC_SEE.push(x[0]);});
