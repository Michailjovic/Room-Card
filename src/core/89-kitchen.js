// ---- The kitchen on the photo (v8.32.0) -------------------------------------------------------------------
// Four more small cards for `elements:`, drawn and fitted like the water heater (88-see-through.js):
// `custom:room-oven`        inside the oven: the heating glows as it heats, and the loaf browns as it bakes
// `custom:room-dishwasher`  inside the dishwasher: washing, rinsing, drying, and on the floor in front of it when it ends
// `custom:room-cooking`     the light of the cooker hood, and steam from the pot, while somebody cooks
// `custom:room-robot-dock`  a robot vacuum parked on the photo: its light says how it is, and while it works its place is empty
const ROC_KI_STR={en:{until:'until {t}',from:'from {t}',fin:'done',err:'fault',act:'check it',pause:'paused',heat:'heating up',bake:'baking',hot:'still hot',light:'lit',wash:'washing',rinse:'rinsing',dry:'drying',tumble:'running',spin:'running',wait:'waiting',cook:'somebody cooks',home:'in its dock',charge:'charging',away:'away',bad:'needs help',busy:'busy in its dock'},
  cs:{until:'do {t}',from:'od {t}',fin:'hotovo',err:'porucha',act:'zkontroluj',pause:'pauza',heat:'nahřívá se',bake:'peče',hot:'ještě horká',light:'svítí',wash:'myje',rinse:'oplachuje',dry:'suší',tumble:'běží',spin:'běží',wait:'čeká',cook:'vaří se',home:'v doku',charge:'nabíjí se',away:'je pryč',bad:'potřebuje pomoc',busy:'v doku má práci'}};
function rocKiT(lang){return ROC_KI_STR[lang]||ROC_KI_STR.en;}
function rocKiTime(lang,t){return rocO2Time(lang,new Date(Math.round(t/60000)*60000));}
// soft clouds that rise from x, y: w wide at the start, h high, a strong (t: seconds)
function rocKiSteam(g,x,y,w,h,a,t,n,c){
  if(!(a>.01))return;g.save();g.globalCompositeOperation='screen';n=Math.round((n||16)*1.7);
  for(let i=0;i<n;i++){const R=rocWhRnd(i*7+3),s=.15,p=(t*s+(i+.6*R())/n)%1,o=R()-.5,x1=x+o*w*.8*(1-.25*p)+Math.sin(p*5.2-t*.6+o*2)*w*.22*p,r=w*(.24+.5*p)*(.8+.4*R());
    rocWhBlob(g,c||[222,232,246],x1,y-h*p,r,r*1.15,a*.2*Math.sin(Math.PI*Math.pow(p,.6))*(1-.4*p));}
  g.restore();
}
// how a number gets where it goes, and a colour too
function rocKiMove(T,o,keys,q){if(!T)return Object.assign({},o);keys.forEach(function(k){if(Array.isArray(o[k]))T[k]=rocWhMix(T[k],o[k],Math.min(1,q));else{const d=o[k]-T[k];T[k]=Math.abs(d)<.004?o[k]:T[k]+d*Math.min(1,q);}});return T;}
// a line of text laid into four corners of the box, as large as it fits
function rocKiText(el,q,bw,bh,txt,c,fill){
  const on=!!(q&&txt);el.style.display=on?'flex':'none';if(!on)return;const s=rocStQuad(el,q,bw,bh);if(el.textContent!==txt)el.textContent=txt;el.style.setProperty('--c',c.map(Math.round).join());
  el.style.fontSize=Math.min(s[1]*(fill||.8),s[0]*.94/Math.max(2,txt.length*.56)).toFixed(1)+'px';
}
const ROC_KI_TXT='position:absolute;left:0;top:0;transform-origin:0 0;display:none;box-sizing:border-box;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;line-height:1;font-variant-numeric:tabular-nums;color:color-mix(in srgb,rgb(var(--c)) 32%,#fff);';

// ---- the oven ----
const ROC_OV_DISP=[[36,-58],[64,-58],[64,-36],[36,-36]];
function rocOvModel(c,S,lang,now,unit,demo){
  const T=rocKiT(lang),A=rocAaModel(lang,Object.assign({},c,{programs:undefined}),S,now),ts=c.temperature?S[c.temperature]:null,F=/F/.test(String(ts&&ts.attributes&&ts.attributes.unit_of_measurement||unit||'')),C=function(v){return F?(v-32)/1.8:v;};
  let v=rocWhGone(ts)?NaN:rocHcNum(ts.state),g=rocHcNum(c.target&&S[c.target]&&S[c.target].state),k=A.kind,p=A.p/100,until=0;const lamp=c.light&&S[c.light]&&S[c.light].state==='on';
  if(demo){const i=Math.floor(now/4000)%4;k=i===3?'fin':'run';v=F?[240,330,356,356][i]:[120,165,180,180][i];g=F?356:180;p=[.1,.45,.85,1][i];until=(Math.floor(now/4000)+1)*4000;}
  const run=k==='run',t=C(v),tg=C(g),cold=run&&isFinite(t)&&isFinite(tg)&&t<tg-6,st=k==='err'||k==='act'||k==='fin'||k==='pause'?k:run?(cold?'heat':'bake'):isFinite(t)&&t>=(rocHcNum(c.hot_above)>0?C(rocHcNum(c.hot_above)):60)?'hot':lamp?'light':'off';
  // the temperature and the end take turns on the display
  const deg=isFinite(v)?Math.round(v)+'°':'',end=demo?now+24e5:A.end,e=isFinite(end)?rocKiTime(lang,end):'';let txt=st==='fin'||st==='err'||st==='act'||st==='pause'?T[st]:st==='hot'||st==='heat'?deg:st==='bake'?deg||e:'';
  if(st==='bake'&&deg&&e&&!demo){const i=Math.floor(now/6000);txt=i%2?e:deg;until=(i+1)*6000;}
  return{na:st==='off',st:st,txt:txt,p:st==='fin'?1:isFinite(p)?Math.round(p*100)/100:-1,hot:!isFinite(t)?(run?.75:0):Math.round(Math.max(0,Math.min(1,(t-40)/190))*50)/50,until:until,glow:rocStPc(c.glow,50)/50,say:T[st==='off'?'':st]?T[st]+(deg?', '+deg:'')+(run&&e?', '+T.until.replace('{t}',e):''):''};
}
// [light inside, the elements, food]
const ROC_OV_LOOK={heat:[1,1,1],bake:[1,.5,1],fin:[.9,0,1],pause:[.75,.1,1],act:[.9,.2,1],err:[.6,0,1],hot:[0,.16,0],light:[1,0,0],off:[0,0,0]};
class RoomOven extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{};return{state:Object.keys(s).filter(function(i){return/^sensor\..*(oven|trouba).*(operation_state|machine_state|status|state)$/.test(i);}).sort()[0]||''};}
  _check(c){if(c.display!==undefined&&c.display!==false&&!rocTvCorners(c.display))throw new Error('room-oven: `display` are four [x, y] pairs in %, from the top left clockwise');}
  _html(){return'<style>.d{'+ROC_KI_TXT+'font-weight:600;border-radius:.2em;background:radial-gradient(closest-side,rgba(var(--c),.3),rgba(var(--c),0)),rgba(4,6,12,.94);text-shadow:0 0 .35em rgb(var(--c));}</style><div class="d" aria-hidden="true"></div>';}
  _model(S,lang,now,unit,demo){return rocOvModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _place(bw,bh){this._bx=[bw,bh];this._show(this._o);}
  _show(o){const c=this._cfg.display;if(this._bx)rocKiText(this.shadowRoot.querySelector('.d'),c===false?null:rocTvCorners(c||ROC_OV_DISP),this._bx[0],this._bx[1],o&&o.txt,o&&(o.st==='fin'?[90,225,140]:o.st==='err'||o.st==='act'?[255,90,80]:[255,160,80])||[255,160,80],.74);}
  _now(o,T,q){const l=ROC_OV_LOOK[o.st];return rocKiMove(T,{lit:l[0],el:l[1],food:l[2]&&this._cfg.food!==false?1:0,br:o.p<0?.55:o.p,heat:o.hot},['lit','el','food','br','heat'],q*3);}
  _draw(g,w,h,m,t){
    const css=rocWhCss,mix=rocWhMix,lit=m.lit,el=m.el,pu=.86+.14*Math.sin(t*1.7)+.03*Math.sin(t*7.3),warm=mix([255,186,110],[255,120,40],.35+.4*m.heat);let q;
    if(lit+el<.01)return;rocStGlow(g,w,h,h*.55,warm,(.3*lit+.14*el*pu)*m.glow);
    g.save();g.beginPath();g.roundRect(0,0,w,h,Math.min(w,h)*.03);g.clip();
    // the walls, lit by the lamp and by the heat
    q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,css(mix([10,6,6],[150,74,24],lit*.9)));q.addColorStop(.38,css(mix([8,5,6],[196,112,42],lit*.86)));q.addColorStop(.74,css(mix([6,4,5],[128,62,20],lit*.9)));q.addColorStop(1,css(mix([4,3,4],[48,22,8],lit)));g.globalAlpha=Math.min(1,lit+el*1.6);g.fillStyle=q;g.fillRect(0,0,w,h);g.globalAlpha=1;
    // the back wall with the fan
    const bx=w*.13,by=h*.1,bw=w*.74,bh=h*.62;q=g.createRadialGradient(w/2,h*.34,0,w/2,h*.36,w*.5);q.addColorStop(0,css([255,206,140],.42*lit));q.addColorStop(1,css([120,50,14],.1*lit));g.fillStyle=q;g.fillRect(bx,by,bw,bh);g.strokeStyle=css([40,16,4],.4*lit);g.lineWidth=Math.max(.6,w*.004);g.strokeRect(bx,by,bw,bh);
    g.save();g.translate(w/2,h*.38);g.strokeStyle=css([60,26,8],.42*lit);for(let i=1;i<4;i++){g.beginPath();g.arc(0,0,h*.055*i,0,7);g.stroke();}if(m.st==='heat'||m.st==='bake'){g.rotate(t*2.2%6.2832);g.strokeStyle=css([40,16,4],.3*lit);for(let i=0;i<6;i++){g.rotate(1.0472);g.beginPath();g.moveTo(h*.03,0);g.quadraticCurveTo(h*.09,h*.02,h*.15,-h*.01);g.stroke();}}g.restore();
    // the rails at the sides
    g.strokeStyle=css([255,214,160],.3*lit);g.lineWidth=Math.max(.7,h*.012);g.beginPath();for(let i=0;i<5;i++){const y=h*(.16+.155*i);g.moveTo(0,y);g.lineTo(w*.115,y+h*.02);g.moveTo(w,y);g.lineTo(w*.885,y+h*.02);}g.stroke();
    // the elements, above and below
    if(el>.01)[[h*.065,1],[h*.93,.8]].forEach(function(e){const a=el*pu*e[1];g.save();g.lineCap='round';g.shadowColor=css([255,90,20],a);g.shadowBlur=h*.16;g.strokeStyle=css([255,96,28],a);g.lineWidth=h*.034;g.beginPath();g.moveTo(w*.1,e[0]);g.lineTo(w*.9,e[0]);g.stroke();g.shadowBlur=0;g.strokeStyle=css([255,214,140],a*a);g.lineWidth=h*.013;g.stroke();g.restore();rocWhBlob(g,[255,90,24],w/2,e[0],w*.6,h*.34,.34*a);});
    // the rack, and the loaf on it: pale dough at first, it rises and browns
    const ry=h*.745;
    if(m.food>.02){const b=m.br,r=Math.min(1,b*2.2),lw=w*(.27+.05*r),lh=h*(.2+.17*r),cx=w/2,col=b<.5?mix([240,216,172],[222,160,84],b*2):mix([222,160,84],[138,72,24],(b-.5)*1.7),f=m.food*Math.max(.25,lit);
      g.globalAlpha=f;q=g.createRadialGradient(cx,ry,0,cx,ry,lw*1.25);q.addColorStop(0,'rgba(20,6,0,.7)');q.addColorStop(1,'rgba(20,6,0,0)');g.fillStyle=q;g.fillRect(cx-lw*1.3,ry-h*.05,lw*2.6,h*.12);
      q=g.createRadialGradient(cx-lw*.2,ry-lh*.95,lh*.06,cx,ry-lh*.35,lw*1.08);q.addColorStop(0,css(mix(col,[255,240,205],.5)));q.addColorStop(.45,css(col));q.addColorStop(1,css(mix(col,[46,18,4],.68)));g.fillStyle=q;
      g.beginPath();g.moveTo(cx-lw,ry-h*.01);g.bezierCurveTo(cx-lw*1.1,ry-lh*.8,cx-lw*.62,ry-lh*1.04,cx,ry-lh);g.bezierCurveTo(cx+lw*.62,ry-lh*1.04,cx+lw*1.1,ry-lh*.8,cx+lw,ry-h*.01);g.quadraticCurveTo(cx,ry+h*.025,cx-lw,ry-h*.01);g.fill();
      g.strokeStyle=css(mix(col,[255,238,200],.55),.35+.5*r);g.lineWidth=h*.022;g.lineCap='round';[-.5,-.12,.26].forEach(function(s){g.beginPath();g.moveTo(cx+lw*s,ry-lh*.86);g.quadraticCurveTo(cx+lw*(s+.2),ry-lh*.76,cx+lw*(s+.25),ry-lh*.44);g.stroke();});g.globalAlpha=1;}
    g.strokeStyle=css(mix([90,70,60],[255,226,180],lit),.3+.5*Math.max(lit,el));g.lineWidth=Math.max(.8,h*.017);g.beginPath();g.moveTo(w*.02,ry+h*.012);g.lineTo(w*.98,ry+h*.012);g.stroke();
    // warm air while it heats
    if(m.st==='heat'||m.st==='bake'){g.globalCompositeOperation='screen';for(let i=0;i<5;i++){const R=rocWhRnd(i+21),p=(t*.2*(.7+.6*R())+R())%1;rocWhBlob(g,[255,150,70],w*(.15+.7*R())+Math.sin(t+i)*w*.03,h*(1-p),w*.13,h*.3,.13*Math.sin(Math.PI*p));}g.globalCompositeOperation='source-over';}
    if(m.st==='fin')rocKiSteam(g,w/2,ry-h*.3,w*.3,h*.5,.35,t,8);
    // the glass: dark at the edges, one reflection
    q=g.createRadialGradient(w/2,h*.5,Math.min(w,h)*.42,w/2,h*.5,w*.66);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(4,2,2,.62)');g.fillStyle=q;g.fillRect(0,0,w,h);
    q=g.createLinearGradient(w*.1,0,w*.75,h);q.addColorStop(.34,'rgba(255,255,255,0)');q.addColorStop(.46,css([255,244,228],.12*lit));q.addColorStop(.56,css([255,244,228],.05*lit));q.addColorStop(.58,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h);g.restore();
    // how far it is, along the lower edge
    if(m.p>=0&&(m.st==='heat'||m.st==='bake'||m.st==='fin'||m.st==='pause')){const c=m.st==='fin'?[90,225,140]:[255,160,80],y=h*1.05,l=Math.max(1.2,h*.026);g.lineCap='round';g.lineWidth=l;g.strokeStyle='rgba(200,180,170,.18)';g.beginPath();g.moveTo(l,y);g.lineTo(w-l,y);g.stroke();if(m.p>.01){g.shadowColor=css(c,.9);g.shadowBlur=h*.09;g.strokeStyle=css(mix(c,[255,255,255],.35));g.beginPath();g.moveTo(l,y);g.lineTo(l+(w-2*l)*m.p,y);g.stroke();g.shadowBlur=0;}}
  }
  _every(o){return o.st==='heat'||o.st==='bake'?60:o.st==='fin'?80:o.st==='hot'?120:1000;}
}

// ---- the dishwasher ----
const ROC_DW_WIN=[11,15,78,78],ROC_DW_FLOOR=[[14,122],[86,122],[87.5,138],[12.5,138]];
const ROC_DW_LOOK={wash:{lit:1,jet:1,warm:0,c:[120,200,255]},rinse:{lit:1,jet:.75,warm:0,c:[120,225,245]},dry:{lit:1,jet:0,warm:1,c:[255,186,120]},wait:{lit:0,jet:0,warm:0,c:[255,170,130]},pause:{lit:.7,jet:0,warm:0,c:[255,190,110]},fin:{lit:0,jet:0,warm:.3,c:[90,225,140]},act:{lit:0,jet:0,warm:0,c:[255,150,80]},err:{lit:0,jet:0,warm:0,c:[255,90,80]},off:{lit:0,jet:0,warm:0,c:[120,200,255]}};
function rocKiRect(v,d){const a=Array.isArray(v)&&v.length===4?v.map(parseFloat):null;return a&&a.every(isFinite)&&a[2]>0&&a[3]>0?a:d||null;}
function rocDwModel(c,S,lang,now,unit,demo){
  const T=rocKiT(lang),A=rocAaModel(lang,Object.assign({},c,{programs:undefined}),S,now),ps=c.phase?S[c.phase]:null;let until=0,open=A.door;
  let st=A.kind==='run'?rocWaPhase(rocWhGone(ps)?'':ps.state,false):{wait:'wait',pause:'pause',fin:'fin',act:'act',err:'err'}[A.kind]||'off';if(st==='spin'||st==='tumble')st='wash';
  if(!demo&&st==='off'&&c.done!==undefined&&evalCond(c.done,S))st='fin';
  let txt=st==='fin'||st==='err'||st==='act'||st==='pause'?T[st]:st==='wait'?(isFinite(A.start)&&A.start>now?T.from.replace('{t}',rocKiTime(lang,A.start)):T.wait):st!=='off'&&isFinite(A.end)?T.until.replace('{t}',rocKiTime(lang,A.end)):'';
  if(demo){const i=Math.floor(now/5000);st=['wash','rinse','dry','dry'][i%4];open=i%4===3;txt=T.until.replace('{t}',rocKiTime(lang,now+27e5));until=(i+1)*5000;}
  return{na:st==='off',st:st,open:open&&(st==='dry'||st==='fin'),txt:txt,until:until,glow:rocStPc(c.glow,50)/50,say:st==='off'?'':T[st]+(txt&&txt!==T[st]?', '+txt:'')};
}
class RoomDishwasher extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{};return{state:Object.keys(s).filter(function(i){return/^sensor\..*(dishwasher|mycka).*(operation_state|machine_state|status|state)$/.test(i);}).sort()[0]||''};}
  _check(c){if(c.floor!==undefined&&c.floor!==false&&!rocTvCorners(c.floor))throw new Error('room-dishwasher: `floor` are four [x, y] pairs in %, from the top left clockwise');['window','crop'].forEach(function(k){if(c[k]!==undefined&&!rocKiRect(c[k]))throw new Error('room-dishwasher: `'+k+'` is [x, y, width, height] in %');});this._bad={};}
  _html(){return'<style>.d{'+ROC_KI_TXT+'font-weight:700;letter-spacing:.01em;color:color-mix(in srgb,rgb(var(--c)) 45%,#fff);text-shadow:0 0 .25em rgb(var(--c)),0 0 .7em rgba(var(--c),.8);overflow:visible;mix-blend-mode:screen;opacity:.92;}.p{position:absolute;overflow:hidden;opacity:0;transition:opacity 1.2s ease;}.p img{position:absolute;max-width:none;display:block;}@media(prefers-reduced-motion:reduce){.p{transition:none;}}</style><div class="d" aria-hidden="true"></div>';}
  _reach(w,h){return[[0,h*.95]];}
  _model(S,lang,now,unit,demo){return rocDwModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _place(bw,bh){this._bx=[bw,bh];this._show(this._o);}
  // a picture of the inside, when there is one: `image` while it washes, `image_dry` while it dries
  _pic(o){const c=this._cfg,u=o&&!o.na&&ROC_DW_LOOK[o.st].lit?(o.st==='dry'&&c.image_dry&&!this._bad[c.image_dry]?c.image_dry:c.image):'';return u&&!this._bad[u]?u:'';}
  _show(o){
    const sr=this.shadowRoot,c=this._cfg,B=this._b,u=this._pic(o),self=this;let p=this._pw;
    if(u&&!p){p=this._pw=document.createElement('div');p.className='p';p.appendChild(document.createElement('img'));p.firstChild.alt='';p.firstChild.addEventListener('error',function(){self._bad[self._pu]=1;self._show(self._o);self._paint();});this._g.insertBefore(p,this._cv);}
    if(p){p.style.opacity=u?'1':'0';if(u&&this._pu!==u){this._pu=u;p.firstChild.src=u;}
      if(B){const W=rocKiRect(c.window,ROC_DW_WIN),k=rocKiRect(c.crop,[0,0,100,100]),pw=W[2]/100*B.w,ph=W[3]/100*B.h,i=p.firstChild.style;p.style.cssText+=';left:'+(W[0]/100*B.w).toFixed(1)+'px;top:'+(W[1]/100*B.h).toFixed(1)+'px;width:'+pw.toFixed(1)+'px;height:'+ph.toFixed(1)+'px;border-radius:'+(Math.min(pw,ph)*.05).toFixed(1)+'px;';
        i.width=(pw*100/k[2]).toFixed(1)+'px';i.height=(ph*100/k[3]).toFixed(1)+'px';i.left=(-k[0]/k[2]*pw).toFixed(1)+'px';i.top=(-k[1]/k[3]*ph).toFixed(1)+'px';}}
    if(this._bx)rocKiText(sr.querySelector('.d'),c.floor===false?null:rocTvCorners(c.floor||ROC_DW_FLOOR),this._bx[0],this._bx[1],o&&o.txt,ROC_DW_LOOK[o?o.st:'off'].c,1.02);
  }
  _now(o,T,q){const k=ROC_DW_LOOK[o.st];return rocKiMove(T,{lit:k.lit,jet:k.jet,warm:k.warm,c:k.c.slice(),op:o.open?1:0},['lit','jet','warm','c','op'],q*2.6);}
  _draw(g,w,h,m,t){
    const css=rocWhCss,mix=rocWhMix,W=rocKiRect(this._cfg.window,ROC_DW_WIN),x=W[0]/100*w,y=W[1]/100*h,a=W[2]/100*w,b=W[3]/100*h,pic=!!this._pic(m),lit=m.lit;let q;
    rocStGlow(g,w,h,h*.55,m.c,(.13*lit+.05)*m.glow);
    if(this._cfg.floor!==false&&m.txt){const f=rocTvCorners(this._cfg.floor||ROC_DW_FLOOR),fx=(f[0][0]+f[1][0])/200*w,fy=(f[0][1]+f[2][1])/200*h;g.save();g.globalCompositeOperation='screen';rocWhBlob(g,m.c,fx,fy,w*.62,h*.15,.34);g.restore();}
    if(lit>.01){g.save();g.beginPath();g.roundRect(x,y,a,b,Math.min(a,b)*.05);g.clip();
      if(!pic)this._inside(g,x,y,a,b,m,t);
      g.globalCompositeOperation='screen';
      if(m.jet>.02){ // the water: drops that fly, and run down the glass
        rocWhBlob(g,m.c,x+a/2,y+b*.95,a*.7,b*.42,.26*m.jet);
        for(let i=0;i<46;i++){const R=rocWhRnd(i+5),s=.55+.7*R(),p=(t*s*.5+R())%1,x0=x+a*(.18+.64*R()),dx=(R()-.5)*a*.5,px=x0+dx*p,py=y+b*(.9-1.5*p*(1-p*.72)),r=Math.max(.5,a*.0052*(.6+R()));g.fillStyle=css([216,240,255],.62*m.jet*Math.sin(Math.PI*p));g.beginPath();g.arc(px,py,r,0,7);g.fill();}
        for(let i=0;i<9;i++){const R=rocWhRnd(i+71),p=(t*(.05+.06*R())+R())%1,px=x+a*(.05+.9*R()),py=y+b*p,l=b*.05;q=g.createLinearGradient(0,py-l,0,py);q.addColorStop(0,css([200,230,255],0));q.addColorStop(1,css([225,242,255],.4*m.jet));g.fillStyle=q;g.fillRect(px,py-l,Math.max(.8,a*.008),l);}}
      if(m.warm>.02){q=g.createRadialGradient(x+a/2,y+b*.9,0,x+a/2,y+b*.8,a*.8);q.addColorStop(0,css([255,150,70],.3*m.warm*lit));q.addColorStop(1,css([255,140,60],0));g.fillStyle=q;g.fillRect(x,y,a,b);rocKiSteam(g,x+a/2,y+b*1.02,a*.8,b*1.05,.62*m.warm*lit,t,18,[236,226,214]);}
      g.globalCompositeOperation='source-over';q=g.createLinearGradient(x,y,x+a,y+b);q.addColorStop(.28,'rgba(255,255,255,0)');q.addColorStop(.42,'rgba(255,255,255,.11)');q.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x,y,a,b);g.restore();
      g.strokeStyle=css(mix(m.c,[200,215,235],.6),.5*lit);g.lineWidth=Math.max(.8,a*.008);g.beginPath();g.roundRect(x,y,a,b,Math.min(a,b)*.05);g.stroke();}
    // the door ajar: a gap at its top, and the steam that comes out of it
    if(m.op>.02){q=g.createLinearGradient(0,-h*.035,0,h*.03);q.addColorStop(0,'rgba(6,8,12,0)');q.addColorStop(.35,css([8,8,12],.95*m.op));q.addColorStop(.8,css([255,190,120],.5*m.op));q.addColorStop(1,css([255,210,160],0));g.fillStyle=q;g.fillRect(w*.01,-h*.035,w*.98,h*.065);if(m.st==='dry')rocKiSteam(g,w/2,h*.01,w*.6,h*.46,.5*m.op,t,20);}
  }
  // without a picture: two racks with glasses and plates, and the arm that turns below them
  _inside(g,x,y,w,h,m,t){
    const css=rocWhCss,mix=rocWhMix,L=m.lit,c=m.c;let q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,css(mix([8,16,28],c,.09),L));q.addColorStop(.6,css(mix([10,30,48],c,.15),L));q.addColorStop(1,css(mix([14,44,62],c,.24),L));g.fillStyle=q;g.fillRect(x,y,w,h);
    g.save();g.globalCompositeOperation='screen';rocWhBlob(g,mix(c,[255,255,255],.4),x+w/2,y+h*.03,w*.5,h*.3,.34*L);g.restore();
    const rack=function(v){g.strokeStyle=css([176,206,230],.55*L);g.lineWidth=Math.max(.6,w*.008);g.beginPath();g.moveTo(x+w*.05,v);g.lineTo(x+w*.95,v);for(let i=0;i<=16;i++){const a=x+w*(.06+.88*i/16);g.moveTo(a,v);g.lineTo(a,v-h*.055);}g.stroke();};
    for(let i=0;i<5;i++){const a=x+w*(.1+.172*i);g.fillStyle=css([190,220,240],.25*L);g.strokeStyle=css([220,238,250],.7*L);g.lineWidth=Math.max(.6,w*.007);g.beginPath();g.roundRect(a,y+h*.15,w*.11,h*.17,[w*.01,w*.01,w*.03,w*.03]);g.fill();g.stroke();}rack(y+h*.35);
    for(let i=0;i<9;i++){const a=x+w*(.12+.094*i);q=g.createLinearGradient(a-w*.04,0,a+w*.04,0);q.addColorStop(0,css([242,248,255],.92*L));q.addColorStop(1,css([126,160,190],.7*L));g.fillStyle=q;g.beginPath();g.ellipse(a,y+h*.63,w*.029,h*.155,.1,0,7);g.fill();}rack(y+h*.79);
    const s=Math.abs(Math.cos(t*2.4))*.3+.04;g.fillStyle=css([190,214,230],.95*L);g.beginPath();g.roundRect(x+w*(.5-s),y+h*.86,w*s*2,h*.028,h*.014);g.fill();
    if(m.jet>.02){g.save();g.globalCompositeOperation='screen';for(let i=0;i<7;i++){const u=(i-3)/3,a=x+w*(.5+u*s*.95),an=-Math.PI/2+u*.5+Math.sin(t*3+i)*.1,l=h*.62;q=g.createLinearGradient(a,y+h*.86,a+Math.cos(an)*l,y+h*.86+Math.sin(an)*l);q.addColorStop(0,css([200,236,255],.6*m.jet));q.addColorStop(1,css([160,218,255],0));g.fillStyle=q;g.beginPath();g.moveTo(a,y+h*.86);g.lineTo(a+Math.cos(an-.07)*l,y+h*.86+Math.sin(an-.07)*l);g.lineTo(a+Math.cos(an+.07)*l,y+h*.86+Math.sin(an+.07)*l);g.fill();}g.restore();}
  }
  _every(o,T){return o.st==='wash'||o.st==='rinse'||o.st==='dry'||o.open?50:T&&(T.lit>.01||T.warm>.31)?80:3000;}
}

// ---- cooking ----
function rocCkModel(c,S,lang,now,unit,demo,last){const on=demo||(c.when!==undefined&&!!evalCond(c.when,S)),h=(rocHcNum(c.hold)>=0?rocHcNum(c.hold):120)*1000,z=!on&&last>0&&now-last<h;return{na:!on&&!z,on:on||z,now:on,until:z?last+h:0,glow:rocStPc(c.glow,50)/50,say:on||z?rocKiT(lang).cook:''};}
class RoomCooking extends RocSeeThrough{
  static getStubConfig(){return{when:{entity:'',state:'on'}};}
  _check(c){if(c.steam!==undefined&&c.steam!==false&&!rocWhSpot(c.steam))throw new Error('room-cooking: `steam` is [x, y, width] in %');}
  // it goes on for a while after the last sign of it: a hob switches itself on and off all the time
  _model(S,lang,now,unit,demo){const o=rocCkModel(this._cfg,S,lang,now,unit,demo,this._last);if(o.now&&!demo)this._last=now;delete o.now;return o;}
  _says(o){return o.say;}
  _now(o,T,q){return rocKiMove(T,{a:o.on?1:0},['a'],q*1.6);}
  _draw(g,w,h,m,t){
    const a=m.a,css=rocWhCss,c=parseCssColor(String(this._cfg.color||''))||[255,232,198],s=this._cfg.steam===false?null:rocWhSpot(this._cfg.steam)||[56,52,14];if(a<.01)return;
    if(this._cfg.light!==false){g.save();g.globalCompositeOperation='screen';
      // soft sides without a filter: the cone, a few times, each a little wider
      for(let i=0;i<18;i++){const k=(i-12)*.008*w,q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,css(c,.034*a*m.glow));q.addColorStop(.4,css(c,.0125*a*m.glow));q.addColorStop(1,css(c,.008*a*m.glow));g.fillStyle=q;g.beginPath();g.moveTo(w*.15-k,0);g.lineTo(w*.85+k,0);g.lineTo(w+k,h);g.lineTo(-k,h);g.fill();}
      rocWhBlob(g,c,w/2,0,w*.42,h*.07,.75*a);rocWhBlob(g,c,w/2,h*.985,w*.62,h*.1,.46*a*m.glow);g.restore();}
    if(s)rocKiSteam(g,s[0]/100*w,s[1]/100*h,s[2]/100*w*1.5,Math.max(h*.2,s[1]/100*h*1.02),a*.95,t,18);
  }
  _every(o,T){return o.on||T&&T.a>.01?50:2000;}
}

// ---- the robot in its place ----
function rocRdModel(c,S,lang,now,unit,demo){
  const T=rocKiT(lang),v=c.vacuum?S[c.vacuum]:null,gone=rocWhGone(v),s=gone?'':String(v.state),b=rocHcNum(c.battery&&S[c.battery]?S[c.battery].state:v&&v.attributes&&v.attributes.battery_level),x=c.status&&S[c.status]?String(S[c.status].state):'',e=c.error&&S[c.error]?String(S[c.error].state):'';
  const bad=s==='error'||!/^(|none|ok|off|no_error|unknown|unavailable|0)$/i.test(e),busy=/emptying|washing_the_mop|wash|drying|duster/i.test(x);let st=demo?['charge','away'][Math.floor(now/4000)%2]:gone?'off':/^(cleaning|returning|paused|idle)$/.test(s)&&!(s==='idle'&&/charg/.test(x))?'away':'home';
  if(st==='home')st=busy?'busy':isFinite(b)&&b<100?'charge':'home';if(bad&&st!=='off')st=st==='away'?'lost':'bad';
  return{na:st==='off',st:st,away:st==='away'||st==='lost',until:demo?(Math.floor(now/4000)+1)*4000:0,glow:rocStPc(c.glow,50)/50,say:st==='off'?'':T[st==='lost'?'bad':st]+(isFinite(b)?', '+Math.round(b)+' %':'')};
}
const ROC_RD_COL={home:[70,235,140],charge:[70,235,140],busy:[90,180,255],bad:[255,80,70],lost:[255,80,70],away:[90,180,255],off:[0,0,0]};
class RoomRobotDock extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{};return{vacuum:Object.keys(s).filter(function(i){return i.indexOf('vacuum.')===0;}).sort()[0]||''};}
  _reach(w,h){return[[0,h*3]];}
  _check(c){if(c.dot!==undefined&&!rocWhSpot(c.dot))throw new Error('room-robot-dock: `dot` is [x, y, radius] in %');}
  _model(S,lang,now,unit,demo){return rocRdModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _now(o,T,q){return rocKiMove(T,{out:o.away?1:0,c:ROC_RD_COL[o.st].slice()},['out','c'],q*2);}
  _draw(g,w,h,m,t){
    const d=rocWhSpot(this._cfg.dot)||[50,30,2],css=rocWhCss,x=d[0]/100*w,y=d[1]/100*h,r=Math.max(1,d[2]/100*w),bad=m.st==='bad'||m.st==='lost',pu=bad?.55+.45*Math.sin(t*4):m.st==='charge'?.55+.45*Math.sin(t*1.6):m.st==='busy'?.6+.4*Math.sin(t*2.6):.75,u=Math.min(w,h*.6);
    if(m.out>.01&&this._cfg.gap!==false){ // it is gone: the dark of the gap, soft at its sides
      const c=parseCssColor(String(this._cfg.gap||''))||[7,9,15],q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,css(c,0));q.addColorStop(.07,css(c,m.out));q.addColorStop(.93,css(c,m.out));q.addColorStop(1,css(c,0));g.fillStyle=q;g.fillRect(0,0,w,h);}
    const a=bad?1:1-m.out;if(a<.01)return;g.save();g.globalCompositeOperation='screen';
    rocWhBlob(g,m.c,x,y+h*.1,Math.min(w*.45,h*3),h*.75,.42*a*pu*m.glow);rocWhBlob(g,m.c,x,h*1.25,w*.5,h*.5,.18*a*pu*m.glow);rocWhBlob(g,m.c,x,y,r*4,r*4,.9*a*pu);g.restore();
    g.fillStyle=css(rocWhMix(m.c,[255,255,255],.72),a*(.35+.65*pu));g.beginPath();g.arc(x,y,r,0,7);g.fill();
  }
  _every(o,T){return o.st==='home'||o.st==='away'&&T&&T.out>.995?4000:60;}
}
[['room-oven',RoomOven],['room-dishwasher',RoomDishwasher],['room-cooking',RoomCooking],['room-robot-dock',RoomRobotDock]].forEach(function(x){if(!customElements.get(x[0]))customElements.define(x[0],x[1]);ROC_SEE.push(x[0]);});
