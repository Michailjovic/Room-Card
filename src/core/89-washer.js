// ---- The washing machine on the photo (v8.31.0) ----------------------------------------------------------
// `custom:room-washer`, a small card for `elements:`: behind the glass of its door the laundry really tumbles – in foam while it
// washes, in clear water while it rinses, pressed to the drum while it spins, in warm air while it dries. The edge of the door
// shows how far it is, its display when it ends. Off, it leaves the photo alone.
// `state` · `phase` · `remaining`, `progress`, `finish`, `planned`, `waiting`, `door`, `power`, `active_state`: as an appliance of
// `sections[].appliances` has them (79-appliances.js) · `dryer: true`: a dryer · `done`: a condition, the laundry still waits in it
// `corners`: the door, round inside them · `drum`: [x, y, radius] in % of the door · `display`: four corners in % of the box.
const ROC_WA_TAG='room-washer';
const ROC_WA_STR={en:{until:'until {t}',from:'from {t}',fin:'done',err:'fault',act:'check it',pause:'paused',wash:'washing',rinse:'rinsing',spin:'spinning',dry:'drying',tumble:'running',wait:'waiting',off:'off'},
  cs:{until:'do {t}',from:'od {t}',fin:'hotovo',err:'porucha',act:'zkontroluj',pause:'pauza',wash:'pere',rinse:'máchá',spin:'ždímá',dry:'suší',tumble:'běží',wait:'čeká',off:'vypnutá'}};
const ROC_WA_DRUM=[46,46,36],ROC_WA_DISP=[[22,82],[78,82],[78,95],[22,95]];
// what each state looks like: light, water, foam, warm air, the turning of the drum (rad/s), colours, sign
const ROC_WA_LOOK={
  wait:{lit:.34,wat:0,foam:0,warm:0,w:0,hue:[150,170,215],ring:[255,150,120],ic:'mdi:timer-sand'},
  wash:{lit:1,wat:.2,foam:1,warm:0,w:3.9,hue:[130,190,255],ring:[90,180,255],ic:'mdi:chart-bubble'},
  tumble:{lit:1,wat:0,foam:0,warm:0,w:3.6,hue:[165,195,240],ring:[90,180,255],ic:'mdi:rotate-right'},
  rinse:{lit:1,wat:.33,foam:.06,warm:0,w:3.4,hue:[110,220,245],ring:[90,220,240],ic:'mdi:waves'},
  spin:{lit:1,wat:0,foam:0,warm:0,w:58,hue:[190,205,240],ring:[185,170,255],ic:'mdi:autorenew'},
  dry:{lit:1,wat:0,foam:0,warm:1,w:4.1,hue:[255,186,120],ring:[255,160,80],ic:'mdi:heat-wave'},
  pause:{lit:.6,wat:.12,foam:.2,warm:0,w:0,hue:[150,175,215],ring:[255,190,110],ic:'mdi:pause'},
  fin:{lit:.85,wat:0,foam:0,warm:0,w:0,hue:[205,225,225],ring:[90,225,140],ic:'mdi:check-bold'},
  act:{lit:.6,wat:.12,foam:.2,warm:0,w:0,hue:[190,180,190],ring:[255,170,90],ic:'mdi:alert'},
  err:{lit:.5,wat:.12,foam:.2,warm:0,w:0,hue:[190,170,190],ring:[255,90,80],ic:'mdi:alert'}};
// the word of the machine for what it does → one of ours (pure). Home Connect, SmartThings, Miele and ThinQ say it in similar words
function rocWaPhase(s,dryer){
  const v=String(s||'').toLowerCase().replace(/[^a-z]/g,'');
  if(/spin|extract/.test(v)&&!/abort/.test(v))return'spin';
  if(/rins|softener|drain|pumping|waterproof/.test(v))return'rinse';
  if(/dry|iron|cupboard|fluff|moisture|wrinkle|coolingdown|heatexchanger|aircool/.test(v))return'dry';
  if(/detect|weigh|sensing|reload/.test(v))return dryer?'dry':'tumble';
  return dryer?'dry':'wash';
}
function rocWaModel(c,S,lang,now,unit,demo){
  const T=ROC_WA_STR[lang]||ROC_WA_STR.en,tm=function(t){return rocO2Time(lang,new Date(Math.round(t/60000)*60000));};
  const A=rocAaModel(lang,Object.assign({},c,{programs:undefined}),S,now),ps=c.phase?S[c.phase]:null;let k=A.kind,until=0;
  let st=k==='run'?rocWaPhase(rocWhGone(ps)?S[c.state]&&S[c.state].state:ps.state,c.dryer===true):{wait:'wait',pause:'pause',fin:'fin',act:'act',err:'err'}[k]||'off';
  // a machine turns itself off after a while; the laundry may still be in it
  if(!demo&&(st==='off')&&c.done!==undefined&&evalCond(c.done,S))st='fin';
  let p=st==='fin'||st==='err'||st==='act'?1:st==='wait'||!isFinite(A.p)?0:A.p/100,txt=st==='fin'||st==='err'||st==='act'||st==='pause'?T[st]:st==='wait'?(isFinite(A.start)&&A.start>now?T.from.replace('{t}',tm(A.start)):''):st!=='off'&&isFinite(A.end)?T.until.replace('{t}',tm(A.end)):'';
  // the studio shows one after another
  if(demo){const l=c.dryer===true?['dry','fin']:['wash','rinse','spin','fin'],i=Math.floor(now/5000);st=l[i%l.length];p=st==='fin'?1:[.35,.72,.94,1][i%l.length];txt=st==='fin'?T.fin:T.until.replace('{t}',tm(now+41e5));until=(i+1)*5000;}
  return{st:st,na:st==='off',p:Math.round(p*100)/100,txt:txt,say:T[st]+(txt&&txt!==T[st]?', '+txt:''),until:until,glow:rocStPc(c.glow,50)/50};
}
// ---- the laundry ----
// a garment: a crumpled patch, lit from above left. Made once, one at a time, so that no frame waits for all of them
const ROC_WA_CLOTH=[[[226,232,242],3],[[62,104,178],8],[[214,222,236],14,[120,150,205]],[[38,52,92],21],[[178,70,76],29],[[236,238,240],35],[[110,160,196],41],[[196,170,120],52],[[150,160,178],60],[[228,232,244],66,[200,84,90]]];
let rocWaCl=[];
function rocWaCloth(rgb,seed,stripe){
  const n=104,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');if(!g||!g.createImageData)return c;
  const im=g.createImageData(n,n),d=im.data,R=rocWhRnd(seed),P=new Float32Array(4096);for(let i=0;i<4096;i++)P[i]=R();
  const v=function(x,y){const X=Math.floor(x),Y=Math.floor(y),f=x-X,h=y-Y,s=f*f*(3-2*f),u=h*h*(3-2*h),a=(X&63)*64,b=((X+1)&63)*64,q=Y&63,r=(Y+1)&63;return(P[a+q]*(1-s)+P[b+q]*s)*(1-u)+(P[a+r]*(1-s)+P[b+r]*s)*u;};
  const H=new Float32Array((n+1)*(n+1));for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const X=x/n*2-1,Y=y/n*2-1,wx=v(X*1.5+19,Y*1.5+10)*1.7,wy=v(X*1.5+10,Y*1.5+27)*1.7,a=1-Math.abs(2*v(X*1.7+wx+10,Y*1.7+wy+10)-1),b=1-Math.abs(2*v(X*3.6+wy*1.5+40,Y*3.6+wx*1.5+10)-1);H[y*(n+1)+x]=a*a*.78+b*b*.22;}
  const ed=new Float32Array(64);for(let k=2;k<7;k++){const a=R()*6.28,m=.16/k*(.6+R());for(let i=0;i<64;i++)ed[i]+=m*Math.sin(i/64*6.2832*k+a);}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const X=x/n*2-1,Y=y/n*2-1,r=Math.hypot(X,Y),an=((Math.atan2(Y,X)/6.2832+1)%1)*64,i0=Math.floor(an),e=.8+ed[i0&63]*(1-an+i0)+ed[(i0+1)&63]*(an-i0),al=Math.max(0,Math.min(1,(e-r)*22));if(!al)continue;
    const i=y*(n+1)+x,h=H[i],k=n/2,bu=Math.max(0,1-r/e),nx=-(H[i+1]-h)*k*.3+X*.9*(1-bu),ny=-(H[i+n+1]-h)*k*.3+Y*.9*(1-bu),L=Math.max(0,(-.45*nx-.72*ny+.62)/Math.sqrt(nx*nx+ny*ny+1));
    const l=(.46+.66*L+.34*(h-.5))*(.55+.45*Math.min(1,bu*3.2)),q=stripe&&Math.sin((X*.8+Y*.5+h*.25)*15)>.25?stripe:rgb,o=(y*n+x)*4,sp=Math.pow(L,7)*46;
    for(let j=0;j<3;j++)d[o+j]=Math.max(0,Math.min(255,q[j]*l+sp));d[o+3]=al*255;}
  g.putImageData(im,0,0);return c;
}
function rocWaCloths(){if(rocWaCl.length<ROC_WA_CLOTH.length){const q=ROC_WA_CLOTH[rocWaCl.length];rocWaCl.push(rocWaCloth(q[0],q[1],q[2]));}return rocWaCl;}
// the laundry in the drum: pieces that its wall takes along until they fall (drum radius 1, in seconds)
function rocWaSim(n){const R=rocWhRnd(11),b=[];for(let i=0;i<n;i++)b.push({x:(R()-.5),y:.1+R()*.6,vx:0,vy:0,r:.25+.11*R(),t:R()*6.28,o:0,k:i});const D={a:0,w:0,b:b};for(let i=0;i<40;i++)rocWaStep(D,.04,0);return D;}
function rocWaStep(D,dt,w){
  const n=Math.max(1,Math.round(dt/.008));dt/=n;const B=D.b;
  for(let q=0;q<n;q++){
    D.w+=(w-D.w)*Math.min(1,dt*(Math.abs(w)>20?1.1:2.6));D.a=(D.a+D.w*dt)%6283.1853;const W=D.w,fast=Math.abs(W)>20;
    for(let i=0;i<B.length;i++){const b=B[i];b.vy+=17*dt;const d=Math.hypot(b.x,b.y)||1e-4,lim=.97-b.r*.8,near=Math.max(0,1-(lim-d)/.3);
      if(near>0){const f=Math.min(1,dt*near*(fast?16:7));b.vx+=(-W*b.y-b.vx)*f;b.vy+=(W*b.x-b.vy)*f;b.o+=(W-b.o)*f;}
      if(Math.abs(W)>12){const c=Math.min(160,W*W*.14);b.vx+=b.x/d*c*dt;b.vy+=b.y/d*c*dt;}
      b.vx*=1-dt*.5;b.vy*=1-dt*.5;b.x+=b.vx*dt;b.y+=b.vy*dt;b.t+=b.o*dt;b.o*=1-dt*.8;
      const e=Math.hypot(b.x,b.y);if(e>lim){const k=lim/e,ux=b.x/e,uy=b.y/e;b.x*=k;b.y*=k;const vn=b.vx*ux+b.vy*uy;if(vn>0){b.vx-=vn*ux*1.05;b.vy-=vn*uy*1.05;}}}
    for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*.6,d2=dx*dx+dy*dy;if(d2>=m*m)continue;
      const d=Math.sqrt(d2)||1e-4,p=(m-d)*.22,ux=dx/d,uy=dy/d;a.x-=ux*p;a.y-=uy*p;b.x+=ux*p;b.y+=uy*p;const rv=(b.vx-a.vx)*ux+(b.vy-a.vy)*uy;if(rv<0){const s=rv*.35;a.vx+=s*ux;a.vy+=s*uy;b.vx-=s*ux;b.vy-=s*uy;}}
  }
}
// the drum behind the glass: radius R px around 0, 0. o: {lit, wat, foam, warm, hue}
function rocWaDrum(g,R,o,D,t){
  const hue=o.hue,lit=o.lit,mix=rocWhMix,css=rocWhCss,sp=Math.min(1,Math.abs(D.w)/26);let q;
  g.save();g.beginPath();g.arc(0,0,R,0,7);g.clip();
  q=g.createRadialGradient(-R*.1,-R*.35,R*.05,0,0,R*1.1);q.addColorStop(0,css(mix([12,15,22],mix(hue,[200,210,225],.45),.1+.52*lit)));q.addColorStop(.55,css(mix([8,10,16],mix(hue,[120,135,160],.4),.06+.34*lit)));q.addColorStop(1,css(mix([3,4,8],hue,.02+.07*lit)));g.fillStyle=q;g.fillRect(-R,-R,2*R,2*R);
  // its holes and lifters
  g.save();g.rotate(D.a%6.2832);
  [[.34,12,.02],[.5,18,.024],[.66,24,.027],[.82,30,.03]].forEach(function(h){
    if(sp>.5){g.beginPath();g.arc(0,0,R*h[0],0,7);g.lineWidth=R*h[2]*2.6;g.strokeStyle=css([10,14,24],.13*lit+.03);g.stroke();return;}
    g.fillStyle=css([3,6,13],(.25+.55*lit)*(1-sp));g.beginPath();for(let i=0;i<h[1];i++){const a=i/h[1]*6.2832+h[0]*9,x=Math.cos(a)*R*h[0],y=Math.sin(a)*R*h[0];g.moveTo(x+R*h[2],y);g.arc(x,y,R*h[2],0,7);}g.fill();});
  if(sp<.6)for(let i=0;i<3;i++){g.rotate(2.0944);q=g.createLinearGradient(0,-R*.07,0,R*.07);q.addColorStop(0,css([235,242,255],.55*lit));q.addColorStop(.5,css([150,165,190],.45*lit));q.addColorStop(1,css([20,26,40],.7));g.fillStyle=q;g.beginPath();g.roundRect(R*.62,-R*.065,R*.4,R*.13,R*.06);g.fill();}
  g.restore();
  const lev=o.wat,wy=function(s){return R*(.98-1.9*lev)+Math.sin(s*5+t*5.1)*R*.022+Math.sin(s*9-t*7.3)*R*.012+s*R*.1*Math.max(-1,Math.min(1,D.w/5));};
  const water=function(al,c){if(lev<=.01)return;g.beginPath();g.moveTo(-R,R);for(let i=0;i<=16;i++){const s=i/8-1;g.lineTo(s*R,wy(s));}g.lineTo(R,R);g.closePath();q=g.createLinearGradient(0,R*(.9-1.9*lev),0,R);q.addColorStop(0,css(mix(c,[255,255,255],.35),al));q.addColorStop(1,css(mix(c,[0,20,60],.4),Math.min(1,al*1.1)));g.fillStyle=q;g.fill();};
  water(.55*Math.max(.35,lit),hue);
  const S=rocWaCloths(),L=D.b.slice().sort(function(a,b){return a.k%3-b.k%3||a.k-b.k;});
  const piece=function(b,al,da){const im=S[b.k%ROC_WA_CLOTH.length];if(!im)return;const z=b.k%3,v=Math.hypot(b.vx,b.vy),st=1+Math.min(.3,v*.055)*(1-sp),an=Math.atan2(b.vy,b.vx),s=b.r*R*(1.3+.08*z);
    g.save();g.rotate(da);g.translate(b.x*R,b.y*R);if(sp>.3){g.rotate(Math.atan2(b.y,b.x));g.scale(.62+.38*(1-sp),1+.55*sp);}else{g.rotate(an);g.scale(st,1/st);g.rotate(-an);}g.rotate(b.t);g.globalAlpha=al;g.drawImage(im,-s,-s,2*s,2*s);g.restore();};
  if(sp>.45){const arc=Math.min(.9,Math.abs(D.w)*.016)*Math.sign(D.w);L.forEach(function(b){for(let i=0;i<8;i++)piece(b,.28,-arc*i/8);});}
  else L.forEach(function(b){const x=b.x*R,y=b.y*R+R*.05,r=b.r*R*1.35;q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(2,5,14,.55)');q.addColorStop(.7,'rgba(2,5,14,.3)');q.addColorStop(1,'rgba(2,5,14,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);piece(b,1,0);});
  // the light of the drum on it
  g.globalCompositeOperation='multiply';q=g.createRadialGradient(-R*.15,-R*.45,R*.1,0,R*.05,R*1.15);q.addColorStop(0,css(mix([40,46,62],mix(hue,[255,255,255],.62),lit)));q.addColorStop(.6,css(mix([24,28,42],mix(hue,[190,200,220],.35),lit)));q.addColorStop(1,css(mix([8,10,18],mix(hue,[40,60,100],.55),lit)));g.fillStyle=q;g.fillRect(-R,-R,2*R,2*R);g.globalCompositeOperation='source-over';
  water(.34,mix(hue,[40,120,220],.4));
  if(lev>.01){g.beginPath();for(let i=0;i<=16;i++){const s=i/8-1;i?g.lineTo(s*R,wy(s)):g.moveTo(s*R,wy(s));}g.lineWidth=R*.022;g.strokeStyle=css([225,242,255],.55*lit);g.stroke();}
  if(o.foam>.01&&lev>.01){const Q=rocWhRnd(77);for(let i=0;i<110;i++){const a=Q(),b=Q(),c=Q();if(a*7%1>o.foam*1.05)continue;const s=a*2-1,r=R*(.018+.05*c*c)*(1-b*.35),x=s*R*.95+Math.sin(t*1.3+i)*R*.012,y=wy(s)-Math.pow(b,2.2)*.34*o.foam*R+R*.02+Math.cos(t*1.7+i*2)*R*.01;
    g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=css([206,224,250],.55*lit);g.fill();g.beginPath();g.arc(x-r*.22,y-r*.26,r*.62,0,7);g.fillStyle=css([255,255,255],.85*lit);g.fill();}}
  if(o.warm>.01){g.globalCompositeOperation='screen';for(let i=0;i<7;i++){const Q=rocWhRnd(i+3),ph=(t*.28*(.7+.6*Q())+Q())%1,x=(Q()*1.5-.75)*R+Math.sin(t*1.4+i*2)*R*.09;rocWhBlob(g,[255,150,70],x,R*(.9-1.8*ph),R*.3,R*.46,.26*o.warm*Math.sin(Math.PI*ph));}g.globalCompositeOperation='source-over';}
  // the glass: a dark edge, two reflections
  q=g.createRadialGradient(0,0,R*.72,0,0,R);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.7,'rgba(0,2,8,.42)');q.addColorStop(1,'rgba(0,2,8,.92)');g.fillStyle=q;g.fillRect(-R,-R,2*R,2*R);
  g.globalCompositeOperation='screen';g.save();g.rotate(-.5);q=g.createLinearGradient(0,-R,0,-R*.35);q.addColorStop(0,'rgba(205,225,255,.2)');q.addColorStop(1,'rgba(205,225,255,0)');g.fillStyle=q;g.beginPath();g.ellipse(0,-R*.52,R*.66,R*.36,0,0,7);g.fill();g.restore();
  g.lineCap='round';g.lineWidth=R*.035;g.strokeStyle='rgba(215,232,255,.3)';g.beginPath();g.arc(0,0,R*.84,2.2,2.75);g.stroke();
  g.restore();
}
class RoomWasher extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{};return{state:Object.keys(s).filter(function(i){return/^sensor\..*(wash|pracka).*(operation_state|machine_state|status|state)$/.test(i);}).sort()[0]||''};}
  _check(c){
    if(c.drum!==undefined&&!rocWhSpot(c.drum))throw new Error('room-washer: `drum` is [x, y, radius] in % of the door');
    if(c.display!==undefined&&c.display!==false&&!rocTvCorners(c.display))throw new Error('room-washer: `display` are four [x, y] pairs in %, from the top left clockwise');
  }
  _html(){return'<style>ha-icon{display:block;}.d{position:absolute;left:0;top:0;transform-origin:0 0;display:none;box-sizing:border-box;align-items:center;justify-content:center;gap:.22em;overflow:hidden;white-space:nowrap;font-weight:600;line-height:1;border-radius:.2em;background:radial-gradient(closest-side,rgba(var(--c),.3),rgba(var(--c),0)),rgba(5,8,15,.88);color:color-mix(in srgb,rgb(var(--c)) 38%,#fff);text-shadow:0 0 .35em rgb(var(--c));font-variant-numeric:tabular-nums;}.d ha-icon{--mdc-icon-size:1em;width:1em;height:1em;filter:drop-shadow(0 0 .12em rgb(var(--c)));}</style><div class="d" aria-hidden="true"><ha-icon></ha-icon><span></span></div>';}
  _model(S,lang,now,unit,demo){return rocWaModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _place(bw,bh){const c=this._cfg.display;this._dq=c===false?null:rocTvCorners(c||ROC_WA_DISP);if(this._dq)this._ds=rocStQuad(this.shadowRoot.querySelector('.d'),this._dq,bw,bh);this._text();}
  _show(o){this._text();}
  _text(){
    const d=this.shadowRoot.querySelector('.d'),o=this._o,k=o&&ROC_WA_LOOK[o.st],on=!!(k&&o.txt&&this._dq&&this._ds);d.style.display=on?'flex':'none';if(!on)return;
    const i=d.firstChild,s=d.lastChild;if(i.getAttribute('icon')!==k.ic){i.setAttribute('icon',k.ic);i.icon=k.ic;}if(s.textContent!==o.txt)s.textContent=o.txt;d.style.setProperty('--c',k.ring.join());
    // as large as the display lets it: about half an em a letter, and the sign
    d.style.fontSize=Math.min(this._ds[1]*.74,this._ds[0]*.94/(o.txt.length*.53+1.25)).toFixed(1)+'px';
  }
  // the drum goes on turning from what it did to what it does
  _now(o,T,q){
    const k=ROC_WA_LOOK[o.st],now=performance.now();if(!k)return T;
    if(!this._D)this._D=rocWaSim(11);if(!T)T=Object.assign({},k,{hue:k.hue.slice(),p:o.p,r:k.ring.slice()});
    const e=Math.min(1,q*3.6);['lit','wat','foam','warm'].forEach(function(x){T[x]+=(k[x]-T[x])*e;});T.hue=rocWhMix(T.hue,k.hue,e);T.r=rocWhMix(T.r,k.ring,e);T.p+=(o.p-T.p)*e;
    // now and then it turns the other way
    const ph=now/1000%24;let w=k.w;if(w&&w<20)w=ph<11?w:ph<12?0:ph<23?-w:0;
    if(this._still()){T.w=0;}else rocWaStep(this._D,Math.min(.06,this._dt||.04),w);
    return T;
  }
  _draw(g,w,h,m,t){
    const k=ROC_WA_LOOK[m.st];if(!k||!this._D)return;const a=rocWhSpot(this._cfg.drum)||ROC_WA_DRUM,R=a[2]/100*w,cx=w/2,cy=h/2,css=rocWhCss,pu=m.st==='fin'||m.st==='err'||m.st==='act'?.65+.35*Math.sin(t*2.4):1;
    rocStGlow(g,w,h,h/2,m.hue,.14*m.lit*m.glow);
    const v=Math.abs(this._D.w)>20?R*.01:0;g.save();g.translate(a[0]/100*w+Math.sin(t*61)*v,a[1]/100*h+Math.cos(t*53)*v);rocWaDrum(g,R,m,this._D,t);g.restore();
    // the edge of the door: how far it is
    const E=function(x,y){g.beginPath();g.ellipse(cx,cy,w*.489,h*.489,0,x,y);};g.save();g.lineCap='round';g.lineWidth=w*.015;g.strokeStyle='rgba(150,175,215,.2)';E(0,7);g.stroke();
    if(m.p>.003){const c=m.r,z=Math.PI*2*Math.min(1,m.p)-Math.PI/2;g.shadowColor=css(c,.95*pu);g.shadowBlur=w*.08;g.strokeStyle=css(c,pu);g.lineWidth=w*.021;E(-Math.PI/2,z);g.stroke();g.shadowBlur=w*.025;g.lineWidth=w*.009;g.strokeStyle=css(rocWhMix(c,[255,255,255],.7),pu);g.stroke();}
    g.restore();
  }
  _every(o,T){const k=ROC_WA_LOOK[o.st];return k&&k.w||this._D&&Math.abs(this._D.w)>.05||rocWaCl.length<ROC_WA_CLOTH.length?40:o.st==='wait'?900:80;}
}
if(!customElements.get(ROC_WA_TAG))customElements.define(ROC_WA_TAG,RoomWasher);
ROC_SEE.push(ROC_WA_TAG);
