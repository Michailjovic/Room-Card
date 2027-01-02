// ---- The bedroom on the photo (v8.33.0) -------------------------------------------------------------------
// Two more small cards for `elements:`, drawn and fitted like the rest of the family (88-see-through.js):
// `custom:room-charger`       a ring of light and a flash over the charger while something charges, amber while it waits for its time
// `custom:room-dehumidifier`  the humidity on the front of the dehumidifier, dry air over it while it runs, red with a full tank
const ROC_BE_STR={en:{charge:'charging',wait:'waiting, turned off',full:'full',run:'drying',idle:'off',ice:'defrosting',err:'fault',tank:'its tank is full',hum:'humidity {n}'},
  cs:{charge:'nabíjí se',wait:'čeká, vypnuto',full:'plná',run:'vysouší',idle:'vypnutý',ice:'odmrazuje se',err:'porucha',tank:'má plnou nádržku',hum:'vlhkost {n}'}};
function rocBeT(lang){return ROC_BE_STR[lang]||ROC_BE_STR.en;}

// ---- the charger ----
const ROC_CH_DISP=[[44,40],[98,40],[98,66],[44,66]],ROC_CH_RING=[24,70,13];
function rocChModel(c,S,lang,now,unit,demo){
  const T=rocBeT(lang),X=demo?{on:Math.floor(now/4000)%3<2,run:Math.floor(now/4000)%3<2,w:42}:rocCgState(c,S),st=!X?'off':X.run?'charge':!X.on&&c.waiting!==false?'wait':'off',w=st==='charge'&&isFinite(X.w)?Math.round(X.w)+' W':'';
  return{na:st==='off',st:st,txt:w,sp:st==='charge'?Math.round(Math.max(.5,Math.min(2,Math.sqrt((X.w||20)/40)))*4)/4:0,until:demo?(Math.floor(now/4000)+1)*4000:0,glow:rocStPc(c.glow,50)/50,say:st==='off'?'':T[st]+(w?', '+w:'')};
}
class RoomCharger extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{},k=Object.keys(s),p=k.filter(function(i){return/^sensor\..*(charg|nabij).*power$/.test(i);}).sort()[0],q=k.filter(function(i){return/^switch\..*(charg|nabij)/.test(i);}).sort()[0],o={};if(q)o.switch=q;if(p)o.power=p;return o;}
  _check(c){if(c.display!==undefined&&c.display!==false&&!rocTvCorners(c.display))throw new Error('room-charger: `display` are four [x, y] pairs in %, from the top left clockwise');if(c.ring!==undefined&&!rocWhSpot(c.ring))throw new Error('room-charger: `ring` is [x, y, radius] in %');}
  _html(){return'<style>.d{'+ROC_KI_TXT+'font-weight:700;justify-content:flex-start;overflow:visible;color:color-mix(in srgb,rgb(var(--c)) 42%,#fff);text-shadow:0 0 .35em rgba(var(--c),.9);}</style><div class="d" aria-hidden="true"></div>';}
  _model(S,lang,now,unit,demo){return rocChModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _place(bw,bh){this._bx=[bw,bh];this._show(this._o);}
  _show(o){const c=this._cfg.display;if(this._bx)rocKiText(this.shadowRoot.querySelector('.d'),c===false?null:rocTvCorners(c||ROC_CH_DISP),this._bx[0],this._bx[1],o&&o.txt,[80,235,145],.82);}
  _now(o,T,q){return rocKiMove(T,{a:o.st==='charge'?1:0,z:o.st==='wait'?1:0},['a','z'],q*3);}
  _draw(g,w,h,m,t){
    const css=rocWhCss,s=rocWhSpot(this._cfg.ring)||ROC_CH_RING,x=s[0]/100*w,y=s[1]/100*h,r=s[2]/100*w,k=Math.max(.05,Math.min(1,(rocHcNum(this._cfg.tilt)>=0?rocHcNum(this._cfg.tilt):25)/100)),G=[70,232,135],A=[255,168,80],pu=.8+.2*Math.sin(t*1.9);
    if(m.a+m.z<.01)return;g.save();g.globalCompositeOperation='screen';
    const ring=function(c,a,l){g.lineWidth=Math.max(.8,r*l);g.strokeStyle=css(c,a);g.beginPath();g.ellipse(x,y,r,r*k,0,0,7);g.stroke();};
    if(m.z>.01){rocWhBlob(g,A,x,y,r*2,r*1.1,.3*m.z*m.glow);ring(rocWhMix(A,[255,255,255],.25),.75*m.z,.09);}
    if(m.a>.01){rocWhBlob(g,G,x,y+r*.25,r*3,r*1.35,.5*m.a*pu*m.glow);rocWhBlob(g,G,x,y,r*1.3,r*.7,.5*m.a*pu);ring(G,.55*m.a,.16);ring([200,255,222],.7*m.a*pu,.07);
      // the current: lights that run around, the faster the more it takes
      for(let i=0;i<3;i++){const a=(t*(.35+.5*(m.sp||1))+i/3)*6.2832;for(let j=0;j<7;j++){const b=a-j*.13;rocWhBlob(g,[225,255,236],x+Math.cos(b)*r,y+Math.sin(b)*r*k,r*.17,r*.15,.85*m.a*(1-j/7));}}
      // the flash above it
      const u=r*1.25,bx=x,by=y-r*k-r*.62-u*.5+Math.sin(t*1.6)*r*.06;rocWhBlob(g,G,bx,by,u*.95,u*.95,.5*m.a*pu);
      g.globalCompositeOperation='source-over';g.fillStyle=css([186,255,212],(.72+.28*pu)*m.a);g.beginPath();[[.12,-.5],[-.3,.08],[-.02,.08],[-.13,.5],[.3,-.1],[.03,-.1]].forEach(function(p,i){g[i?'lineTo':'moveTo'](bx+p[0]*u,by+p[1]*u);});g.closePath();g.fill();}
    g.restore();
  }
  _every(o,T){return o.st==='charge'?50:T&&T.a>.01?60:3000;}
}

// ---- the dehumidifier ----
const ROC_DH_DISP=[[14,30],[86,30],[86,52],[14,52]],ROC_DH_COL={run:[105,212,255],ice:[170,190,255],idle:[126,158,186],full:[255,88,72],err:[255,88,72],off:[0,0,0]};
function rocDhModel(c,S,lang,now,unit,demo){
  const T=rocBeT(lang),s=c.entity?S[c.entity]:null,on=function(id){const x=id&&S[id];return!!x&&/^(on|true|problem|full|[1-9]\d*)$/i.test(String(x.state));},hs=c.humidity?S[c.humidity]:null,v=rocHcNum(rocWhGone(hs)?s&&s.attributes&&s.attributes.current_humidity:hs.state);
  const live=!rocWhGone(s);let st=on(c.tank)?'full':on(c.fault)?'err':!live?'off':/^(off|idle|standby)$/.test(String(s.state))?'idle':on(c.defrost)?'ice':'run';if(demo)st=['run','run','full'][Math.floor(now/4000)%3];
  const h=isFinite(v)?rocHcFmt(lang,v,0)+(lang==='en'?'%':' %'):demo?'58 %':'';let txt=h,until=demo?(Math.floor(now/4000)+1)*4000:0;
  if(st==='idle'&&c.idle===false)st='off';if(st==='off')txt='';
  if(st==='full'||st==='err'){const i=Math.floor(now/4000);txt=i%2&&h?h:T[st];until=(i+1)*4000;} // what is wrong and the humidity take turns
  return{na:st==='off',st:st,txt:txt,until:h||demo?until:0,glow:rocStPc(c.glow,50)/50,say:st==='off'?'':T[st==='full'?'tank':st]+(h?', '+T.hum.replace('{n}',h):'')};
}
class RoomDehumidifier extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{};return{entity:Object.keys(s).filter(function(i){return i.indexOf('humidifier.')===0;}).sort()[0]||''};}
  _check(c){if(c.display!==undefined&&c.display!==false&&!rocTvCorners(c.display))throw new Error('room-dehumidifier: `display` are four [x, y] pairs in %, from the top left clockwise');if(c.air!==undefined&&c.air!==false&&!rocWhSpot(c.air))throw new Error('room-dehumidifier: `air` is [x, y, width] in %');}
  _reach(w,h){return[[w*.3,h*.95]];}
  _html(){return'<style>.d{'+ROC_KI_TXT+'font-weight:700;overflow:visible;text-shadow:0 0 .4em rgba(var(--c),.95);transition:opacity .8s;}.d.s{background:#070c14;border-radius:.22em;box-shadow:inset 0 0 0 .04em rgba(255,255,255,.1);}</style><div class="d" aria-hidden="true"></div>';}
  _model(S,lang,now,unit,demo){return rocDhModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _place(bw,bh){this._bx=[bw,bh];this._show(this._o);}
  _show(o){const c=this._cfg.display,d=this.shadowRoot.querySelector('.d');if(!this._bx)return;rocKiText(d,c===false?null:rocTvCorners(c||ROC_DH_DISP),this._bx[0],this._bx[1],o&&o.txt,ROC_DH_COL[o?o.st:'off'],this._cfg.screen===true?.78:.92);d.classList.toggle('s',this._cfg.screen===true);d.style.opacity=o&&o.st==='idle'?(this._cfg.screen===true?'.85':'.62'):'1';}
  _now(o,T,q){return rocKiMove(T,{c:ROC_DH_COL[o.st].slice(),air:o.st==='run'?1:0,lit:o.st==='idle'||o.st==='off'?0:1,bad:o.st==='full'||o.st==='err'?1:0},['c','air','lit','bad'],q*2.4);}
  _draw(g,w,h,m,t){
    const css=rocWhCss,pu=m.bad>.01?1-.45*m.bad*(.5+.5*Math.sin(t*3.4)):1,A=this._cfg.air===false?null:rocWhSpot(this._cfg.air)||[50,1,76];
    if(m.lit<.01&&m.air<.01)return;g.save();g.globalCompositeOperation='screen';
    rocWhBlob(g,m.c,w/2,h*1.03,w*.95,h*.13,.34*m.lit*pu*m.glow);rocWhBlob(g,m.c,w/2,h*.42,w*.62,h*.24,(.12+.34*m.bad)*m.lit*pu*m.glow);
    if(A&&m.air>.01){ // dry air: soft streams that rise, sway and thin out
      const x=A[0]/100*w,y=A[1]/100*h,a=A[2]/100*w,L=h*.82;rocWhBlob(g,m.c,x,y,a*.62,h*.05,.5*m.air*m.glow);g.lineCap='butt';
      for(let i=0;i<4;i++){const u=(i-1.5)/3,f=i*1.9,n=26;for(let j=0;j<n;j++){const p=j/n,q=(j+1)/n,e=Math.pow(Math.max(0,Math.sin(((p*1.25-t*.42-i*.27)%1+1)%1*Math.PI)),2),al=.5*m.air*e*(1-p)*Math.min(1,p*7+.15);if(al<.015)continue;
        const X=function(s){return x+u*a*(1+s*.35)+Math.sin(s*5.4-t*1.5+f)*w*.07*s*1.5;};g.beginPath();g.moveTo(X(p),y-L*p);g.lineTo(X(q),y-L*q);[[.15,.2],[.085,.34],[.04,.6]].forEach(function(k){g.strokeStyle=css([206,240,255],al*k[1]);g.lineWidth=w*k[0]*(.7+.9*p);g.stroke();});}}}
    g.restore();
  }
  _every(o,T){return o.st==='run'?50:o.st==='full'||o.st==='err'?70:T&&(T.air>.01||T.lit>.01&&o.st==='idle')?60:3000;}
}
[['room-charger',RoomCharger],['room-dehumidifier',RoomDehumidifier]].forEach(function(x){if(!customElements.get(x[0]))customElements.define(x[0],x[1]);ROC_SEE.push(x[0]);});
