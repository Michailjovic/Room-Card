// ---- The boiler of the heating on the photo (v8.29.0) ----------------------------------------------------
// `custom:room-boiler`, a small card for `elements:` like the water heater: a glass door, and behind it the heating rods in the
// water. As many glow as the boiler takes power, so a step of its power is a rod; the water turns from blue to orange and moves
// while the pump runs. Below, the rooms the heat goes to. While cheap electricity is awaited, the door says from when it heats.
// `power`, `max` (kW) and `steps` · `heating`: a sensor, for a boiler without a power meter · `heat_above` / `pump_above` (W) or
// `pump` · `rooms`: [{entity, icon, when}] · `blocked` and `blocked_until` · `temperature` · `errors` · `corners`: the door seen at
// an angle · `display`: four corners in % of the box, a sign of its state drawn over the boiler's own display · `glow`.
const ROC_BO_TAG='room-boiler';
const ROC_BO_STR={en:{heat:'heating',pump:'pump running',wait:'waiting',until:'waiting until {t}',err:'fault',off:'off'},cs:{heat:'topí',pump:'čerpadlo dobíhá',wait:'čeká',until:'čeká do {t}',err:'porucha',off:'netopí'}};
const ROC_BO_SIGN={err:'mdi:alert',wait:'mdi:timer-sand',heat:'mdi:radiator',pump:'mdi:pump',off:'mdi:radiator'};
// does this room take heat: what a thermostat does (or, while the boiler is blocked, wants), a valve that is open (pure)
function rocBoRoom(r,S,blk){
  if(r.when!==undefined)return!!evalCond(r.when,S);
  const s=S[r.entity];if(rocWhGone(s))return false;
  if(String(r.entity).indexOf('climate.')===0){const a=s.attributes||{};return/heating$/.test(String(a.hvac_action||''))||blk&&s.state!=='off'&&rocHcNum(a.temperature)>rocHcNum(a.current_temperature);}
  return/^(on|open|opening|heating)$/.test(s.state)||rocHcNum(s.state)>0;
}
// what the picture shows, from the states (pure). demo: the studio shows it heating
function rocBoModel(c,S,lang,now,unit,demo){
  const N=function(v,d){const n=rocHcNum(v);return isFinite(n)&&n>0?n:d;},on1=function(id){const s=id?S[id]:null;return!!s&&/^(on|heat|heating|running)$/.test(s.state);};
  const ps=c.power?S[c.power]:null,max=N(c.max,6),n=Math.max(1,Math.min(12,Math.round(N(c.steps,6)))),T=ROC_BO_STR[lang]||ROC_BO_STR.en;
  let pw=rocWhGone(ps)?NaN:rocPcW(ps);if(demo)pw=max*1000*Math.ceil(n*.6)/n;
  const ts=c.temperature?S[c.temperature]:null,tv=rocWhGone(ts)?NaN:rocHcNum(ts.attributes&&ts.attributes.current_temperature!=null?ts.attributes.current_temperature:ts.state),F=/F/.test(String(ts&&ts.attributes&&ts.attributes.unit_of_measurement||unit||''));
  const na=!isFinite(pw)&&(!c.heating||rocWhGone(S[c.heating]))&&!isFinite(tv),on=isFinite(pw)?pw>N(c.heat_above,300):on1(c.heating);
  // what it takes, in rods: 1.04 kW of a step of 1 kW is one rod, and not one and a bit
  let lit=on?(isFinite(pw)?Math.min(n,pw/1000/max*n):n):0;if(Math.abs(lit-Math.round(lit))<.16)lit=Math.round(lit);if(on)lit=Math.max(.34,lit);
  const pump=on||(c.pump?on1(c.pump):isFinite(pw)&&pw>N(c.pump_above,20)),blk=!on&&!demo&&c.blocked!==undefined&&!!evalCond(c.blocked,S);
  const rooms=(Array.isArray(c.rooms)?c.rooms:[]).slice(0,6).map(function(r,i){const e=S[r.entity];return[r.icon||e&&e.attributes&&e.attributes.icon||'mdi:radiator',demo?i%2===0:rocBoRoom(r,S,blk)];});
  const us=c.blocked_until?S[c.blocked_until]:null,ut=rocWhGone(us)?NaN:Date.parse(us.state),es=c.errors?S[c.errors]:null,err=!demo&&!rocWhGone(es)&&(rocHcNum(es.state)>0||es.state==='on');
  const wait=blk&&(!rooms.length||rooms.some(function(r){return r[1];})),till=wait&&isFinite(ut)&&ut>now?rocO2Time(lang,ut):'',st=err?'err':on?'heat':wait?'wait':pump?'pump':'off';
  const kw=pw/1000,num=err?T.err:on&&isFinite(pw)?rocHcFmt(lang,kw,Math.abs(kw-Math.round(kw))<.16?0:1):till||(!wait&&isFinite(tv)?String(Math.round(tv)):'');
  return{na:na,on:on,lit:lit,n:n,pump:pump,wait:wait,err:err,st:st,rooms:rooms,num:num,unit:err||!num?'':on?(isFinite(pw)?'kW':''):till?'':'°',sign:!c.display&&(err||wait)?st:'',
    warm:isFinite(tv)?Math.max(0,Math.min(1,((F?(tv-32)/1.8:tv)-18)/42)):on?.35+.65*lit/n:pump?.3:0,say:err?T.err:wait?(till?T.until.replace('{t}',till):T.wait):T[st],glow:Math.max(0,Math.min(100,isFinite(rocHcNum(c.glow))?rocHcNum(c.glow):50))/50};
}
// the picture of one moment (pure drawing). w, h: the door in px, o: the model, t: seconds
function rocBoDraw(g,w,h,o,t){
  const u=Math.min(w,h*.65),n=o.n,lit=o.lit,heat=lit/n,run=o.pump,X=rocWhTex(),sh=o.rooms.length?h*.8:h,hot=[255,130,50];let q;
  rocStGlow(g,w,h,h*.45,hot,(lit>0?.10+.30*heat+.02*Math.sin(t*1.7):o.warm*.25)*o.glow);
  const door=function(a){g.beginPath();g.roundRect(-a,-a,w+a*2,h+a*2,u*.03+a*.5);};
  g.save();door(u*.035);g.fillStyle='rgba(6,9,16,.95)';g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=u*.07;g.fill();g.restore();
  door(u*.038);g.lineWidth=Math.max(1,u*.014);q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'rgba(214,228,255,.75)');q.addColorStop(.6,'rgba(150,170,210,.45)');q.addColorStop(1,'rgba(205,220,250,.65)');g.strokeStyle=q;g.stroke();
  g.save();door(0);g.clip();
  // the water, its clouds and veins
  q=g.createLinearGradient(0,0,0,sh);q.addColorStop(0,rocWhCss(rocWhMix([38,62,94],[240,132,50],o.warm)));q.addColorStop(1,rocWhCss(rocWhMix([14,26,46],[176,38,18],o.warm)));g.fillStyle=q;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='multiply';rocWhTile(g,rocWhTint(X.cloud,[24,14,36]),0,0,w,sh,u*1.1,Math.sin(t*.2)*u*.1,-t*h*(run?.05:.006),.5);
  g.globalCompositeOperation='screen';rocWhTile(g,rocWhTint(X.vein,rocWhMix([120,160,210],lit>0?[255,206,130]:[255,190,140],Math.min(1,o.warm*2.5))),0,0,w,sh,u*.85,Math.sin(t*.3)*u*.08,-t*h*(run?.085:.008),run?.26:.13);
  // the rods: a step of power each
  const gap=Math.min((w-u*.14)/n,u*.26),x0=w/2-gap*(n-1)/2,y0=h*(o.rooms.length?.375:.42),y1=sh+h*.03,k=function(i){return Math.max(0,Math.min(1,lit-i));};
  for(let i=0;i<n;i++){const a=k(i);if(a>0)rocWhBlob(g,[255,160,60],x0+gap*i,(y0+y1)/2,gap*1.3,(y1-y0)*.72,(.66+.06*Math.sin(t*6+i*1.7))*a);}
  g.globalCompositeOperation='source-over';g.lineCap='round';
  for(let i=0;i<n;i++){const a=k(i),x=x0+gap*i,r=gap*.2,p=function(lw,c){g.beginPath();g.moveTo(x-r,y1);g.lineTo(x-r,y0+r);g.arc(x,y0+r,r,Math.PI,0);g.lineTo(x+r,y1);g.lineWidth=lw;g.strokeStyle=c;g.stroke();};
    g.save();if(a>0){g.shadowColor=rocWhCss([255,180,60],a);g.shadowBlur=u*.07;}p(gap*.24,rocWhCss(rocWhMix([30,38,54],[255,104,22],a),.95));g.shadowBlur=0;
    p(gap*.15,rocWhCss(rocWhMix([118,132,156],[255,206,92],a)));p(gap*.065,rocWhCss(rocWhMix([196,208,230],[255,253,240],a),a>0?.86+.14*Math.sin(t*8+i*2):.6));g.restore();}
  if(run){const R=rocWhRnd(5),m=Math.round((8+heat*30)*Math.min(2,w/u));for(let i=0;i<m;i++){const a=R(),b=R(),c=R(),ph=(t*(lit>0?.35:.16)*(.6+b)+c)%1;g.beginPath();g.arc(w*(.06+.88*a)+Math.sin(t*2+i)*u*.01,sh*(1-ph),u*(.006+.010*b),0,7);g.fillStyle='rgba(255,250,235,'+(.55*Math.sin(Math.PI*ph)).toFixed(2)+')';g.fill();}}
  // how much it takes, or from when it will heat
  if(o.num||o.sign){
    q=g.createLinearGradient(0,0,0,h*.36);q.addColorStop(0,'rgba(10,8,16,.5)');q.addColorStop(.7,'rgba(10,8,16,.3)');q.addColorStop(1,'rgba(10,8,16,0)');g.fillStyle=q;g.fillRect(0,0,w,h*.36);
    const F=o.font||'sans-serif',fs=u*.34,f1='600 '+fs.toFixed(1)+'px '+F,f2='500 '+(fs*(o.unit==='°'?.62:.56)).toFixed(1)+'px '+F,sp=o.unit==='°'?fs*.02:fs*.14,sg=o.sign?fs*.95:0;
    g.save();g.textAlign='left';g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=u*.05;g.fillStyle='#fff';g.font=f1;const a=g.measureText(o.num).width;g.font=f2;const b=o.unit?g.measureText(o.unit).width+sp:0,tot=a+b+sg,z=Math.min(1,w*.88/Math.max(1,tot));
    g.translate(w/2,h*.235-fs*(1-z)*.35);g.scale(z,z);if(o.sign)rocBoSign(g,o.sign,-tot/2+fs*.36,-fs*.36,fs*.36,t);g.font=f1;g.fillText(o.num,-tot/2+sg,0);if(o.unit){g.font=f2;g.fillText(o.unit,-tot/2+sg+a+sp,o.unit==='°'?-fs*.17:0);}g.restore();
  }
  // the shelf with the rooms: sparks of warm water run down to those that take heat (the icons lie over the canvas)
  if(o.rooms.length){
    q=g.createLinearGradient(0,sh,0,h);q.addColorStop(0,'#1c222d');q.addColorStop(1,'#0b0e14');g.fillStyle=q;g.fillRect(0,sh,w,h-sh);g.fillStyle='rgba(205,220,250,.5)';g.fillRect(0,sh-h*.004,w,h*.008);
    if(run)o.rooms.forEach(function(r,i,L){if(!r[1])return;const x=w*(i+.5)/L.length,cy=h*.905;g.globalCompositeOperation='screen';rocWhBlob(g,[255,140,50],x,cy,u*.2,h*.13,.55);for(let j=0;j<2;j++){const ph=(t*.8+j/2)%1;rocWhBlob(g,[255,236,200],x,sh+(cy-sh)*.9*ph,u*.035,u*.05,Math.sin(Math.PI*ph));}g.globalCompositeOperation='source-over';});
  }
  if(o.wait){g.fillStyle='rgba(8,11,18,.25)';g.fillRect(0,h*.34,w,sh-h*.34);}
  g.globalCompositeOperation='screen';q=g.createLinearGradient(0,0,w,h*.5);[[.3,0],[.42,.12],[.5,.03],[.56,.08],[.6,0]].forEach(function(s){q.addColorStop(s[0],'rgba(190,212,255,'+s[1]+')');});g.fillStyle=q;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';
  q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(.12,'rgba(0,0,0,0)');q.addColorStop(.9,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=q;g.fillRect(0,0,w,h);
  if(o.na){g.fillStyle='rgba(14,18,27,.72)';g.fillRect(0,0,w,h);}
  g.restore();
}
// beside the number when the boiler has no display on the photo: a fault, or an hourglass
function rocBoSign(g,k,x,y,r,t){
  if(k==='err'){rocWhSign(g,'err',x,y,r,t);return;}
  g.save();g.translate(x,y);g.scale(r,r);g.fillStyle='#ffb3a4';g.fillRect(-.72,-1,1.44,.24);g.fillRect(-.72,.76,1.44,.24);
  g.beginPath();g.moveTo(-.56,-.76);g.lineTo(.56,-.76);g.lineTo(.56,-.5);g.lineTo(.12,0);g.lineTo(.56,.5);g.lineTo(.56,.76);g.lineTo(-.56,.76);g.lineTo(-.56,.5);g.lineTo(-.12,0);g.lineTo(-.56,-.5);g.closePath();g.fill();g.restore();
}
class RoomBoiler extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{};return{power:Object.keys(s).filter(function(i){return/^sensor\..*(boiler|kotel).*power/.test(i);}).sort()[0]||''};}
  _check(c){
    if(c.display!==undefined&&!rocTvCorners(c.display))throw new Error('room-boiler: `display` are four [x, y] pairs in %, from the top left clockwise');
    if(c.rooms!==undefined&&!(Array.isArray(c.rooms)&&c.rooms.every(function(r){return r&&typeof r==='object'&&(r.entity||r.when!==undefined);})))throw new Error('room-boiler: `rooms` is a list of {entity, icon}');
  }
  _html(){
    return'<style>ha-icon{display:block;}.r{position:absolute;top:90.5%;width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);--mdc-icon-size:var(--s);color:rgba(140,154,180,.45);transition:color .6s;}.r.want{color:#b9c8e0;}.r.flow{color:#ffe6c6;filter:drop-shadow(0 0 calc(var(--s)*.16) rgba(255,150,60,.9));}'
      +'.d{position:absolute;left:0;top:0;transform-origin:0 0;display:none;box-sizing:border-box;align-items:center;justify-content:center;background:radial-gradient(closest-side,rgba(var(--c),var(--a)),transparent),linear-gradient(#0c1420,#060a12);border:1px solid rgba(170,190,225,.5);border-radius:3px;--mdc-icon-size:var(--i);}'
      +'.d ha-icon{width:var(--i);height:var(--i);color:color-mix(in srgb,rgb(var(--c)) 55%,#fff);filter:drop-shadow(0 0 calc(var(--i)*.12) rgb(var(--c)));}.d.off ha-icon{color:#8391ab;opacity:.5;filter:none;}</style><div class="d" aria-hidden="true"><ha-icon></ha-icon></div>';
  }
  _place(bw,bh){
    const d=this.shadowRoot.querySelector('.d'),q=rocTvCorners(this._cfg.display);d.style.display=q?'flex':'none';
    if(q){const p=q.map(function(v){return[v[0]/100*bw,v[1]/100*bh];}),L=function(a,b){return Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);},w=Math.max(4,(L(0,1)+L(3,2))/2),h=Math.max(4,(L(0,3)+L(1,2))/2);
      d.style.width=w.toFixed(1)+'px';d.style.height=h.toFixed(1)+'px';d.style.setProperty('--i',(Math.min(w*.9,h*.8)).toFixed(1)+'px');d.style.transform=rocTvMatrix(w,h,p)||'none';}
    this._icons();
  }
  _show(o){
    const g=this._g,sig=JSON.stringify([o.rooms.map(function(r){return r[0];})]);
    if(sig!==this._rs){this._rs=sig;g.querySelectorAll('.r').forEach(function(e){e.remove();});o.rooms.forEach(function(r){const e=document.createElement('ha-icon');e.className='r';e.setAttribute('icon',r[0]);e.icon=r[0];g.appendChild(e);});this._icons();}
    g.querySelectorAll('.r').forEach(function(e,i){const on=o.rooms[i][1];e.className='r'+(on?o.pump?' flow':' want':'');});
    const d=this.shadowRoot.querySelector('.d'),i=d.firstChild,c={err:'255,90,80',wait:'255,120,100',heat:'255,160,70',pump:'120,200,255',off:'96,120,150'}[o.st],ic=ROC_BO_SIGN[o.st];
    d.className='d '+o.st;d.style.setProperty('--c',c);d.style.setProperty('--a',o.st==='off'?'.08':'.4');if(i.getAttribute('icon')!==ic){i.setAttribute('icon',ic);i.icon=ic;}
  }
  _icons(){const b=this._b,l=this._g?this._g.querySelectorAll('.r'):[];if(!b||!l.length)return;const s=Math.min(b.h*.165,b.w*.84/l.length,b.w*.27).toFixed(1)+'px';l.forEach(function(e,i){e.style.setProperty('--s',s);e.style.left=((i+.5)/l.length*100).toFixed(2)+'%';});}
  _model(S,lang,now,unit,demo){return rocBoModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.na?'':(o.on&&o.num&&!o.err?o.num+' '+o.unit+', ':'')+o.say;}
  _now(o,T,q){if(!T)return{lit:o.lit,warm:o.warm};const d=o.lit-T.lit;T.lit=Math.abs(d)<.02?o.lit:T.lit+d*Math.min(1,q*4);T.warm+=(o.warm-T.warm)*q*.6;return T;} // a rod lights up within a second, the water takes its time
  _draw(g,w,h,m,t){rocBoDraw(g,w,h,m,t);}
  _every(o,T){return o.pump||T&&(Math.abs(T.warm-o.warm)>.01||T.lit!==o.lit)?40:190;}
}
if(!customElements.get(ROC_BO_TAG))customElements.define(ROC_BO_TAG,RoomBoiler);
const rocIsBoiler=function(el){return!!(el&&el.card&&el.card.type==='custom:'+ROC_BO_TAG);};
