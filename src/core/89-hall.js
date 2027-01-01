// ---- Small lights on the photo (v8.31.0) ------------------------------------------------------------------
// Four small cards for `elements:`, drawn and fitted like the water heater (88-see-through.js):
// `custom:room-glass-door`  light behind the glass of a door while it is lit in the `room` behind it; a tap goes there
// `custom:room-network`     the lights of switches and a router: they flicker with the real traffic, and are red without the internet
// `custom:room-power`       how much the home takes, on the door of the switchboard
// `custom:room-lock`        the keypad of a door lock: lit for a while when somebody unlocks it or rings
const ROC_HA_WARM=[255,190,115];
// ---- the door ----
// the lights of a room of this card (pure)
function rocGdLights(cfg,room){
  if(!cfg||room===undefined||room===null||room==='')return[];const i=Array.isArray(cfg.rooms)?roomMatch(cfg,room):-1;if(i<0)return[];
  return lcNormEnts(roomMerge(cfg,i).light_controls).map(function(e){return e.entity;}).filter(function(id){return/^(light|switch)\./.test(id);});
}
// 8.32.0: a picture of a room made smaller has no light strip of its own, so its doors are told their lights (`from`: the whole card)
function rocGdFill(cfg,from){
  const one=function(o){if(o&&Array.isArray(o.elements))o.elements=o.elements.map(function(e){const c=e&&e.card;if(!c||c.type!=='custom:room-glass-door'||c.lights||c.when!==undefined)return e;const l=rocGdLights(from,c.room);return l.length?Object.assign({},e,{card:Object.assign({},c,{lights:l})}):e;});};
  one(cfg);(Array.isArray(cfg.rooms)?cfg.rooms:[]).forEach(one);return cfg;
}
function rocGdBars(v,d){ // at most 24, a wall of glass blocks is long
  const a=Array.isArray(v)?v.map(parseFloat).filter(function(x){return x>0;}):[],n=Math.max(1,Math.min(24,Math.round(a.length||parseFloat(v)||d))),l=a.length?a:Array(n).fill(1),s=l.reduce(function(x,y){return x+y;},0);return l.map(function(x){return x/s;});}
function rocGdModel(c,S,lang,now,unit,demo,cfg){
  const ids=[].concat(c.lights||rocGdLights(cfg,c.room)),on=ids.filter(function(id){return S[id]&&S[id].state==='on';});
  const lit=demo||(c.when!==undefined?!!evalCond(c.when,S):on.length>0);let b=0,rgb=[0,0,0],n=0;
  on.forEach(function(id){const x=rocLsRead(S[id]),q=/^light\./.test(id)?rocLsRgb(x,S[id]):null;b=Math.max(b,x.b||1);if(q){n++;for(let k=0;k<3;k++)rgb[k]+=q[k];}});
  const col=n?rocWhMix(rgb.map(function(v){return v/n;}),ROC_HA_WARM,.45):ROC_HA_WARM,i=cfg&&Array.isArray(cfg.rooms)&&c.room!=null?roomMatch(cfg,c.room):-1,r=i>=0?cfg.rooms[i]:null;
  return{na:false,on:lit,a:lit?.45+.55*Math.sqrt(demo?.8:Math.max(.02,b||.7)):0,c:col.map(Math.round),say:(r&&(r.name||r.id)||'')+(r?': ':'')+(lit?(lang==='cs'?'svítí se':'lit'):(lang==='cs'?'tma':'dark')),glow:rocStPc(c.glow,50)/50};
}
// a wall of glass blocks (8.32.0): thick glass, light at the edge of each, and waves in it that no two of them have alike
function rocGdBlocks(g,w,h,X,Y,b,c,a){
  const css=rocWhCss,mix=rocWhMix,W=w-b*(X.length-1),H=h-b*(Y.length-1),R=rocWhRnd(31);let y=0;
  g.save();g.fillStyle=css(mix([30,22,16],c,.16),.9*a);g.fillRect(0,0,w,h);
  Y.forEach(function(ry){let x=0;const ch=ry*H;X.forEach(function(cx){const cw=cx*W,r=Math.min(cw,ch)*.1,e=Math.min(cw,ch)*.13,k=.8+.35*R();let q=g.createLinearGradient(x,y,x+cw,y+ch);
    q.addColorStop(0,css(mix(c,[255,248,232],.62*k),.94*a));q.addColorStop(.5,css(mix(c,[196,150,104],.12+.3*R()),.9*a));q.addColorStop(1,css(mix(c,[255,244,222],.5*k),.94*a));
    g.save();g.beginPath();g.roundRect(x,y,cw,ch,r);g.clip();g.fillStyle=q;g.fillRect(x,y,cw,ch);
    // the edge of thick glass: bright above and left, dark below and right
    g.lineWidth=e;g.strokeStyle=css([255,250,236],.42*a);g.beginPath();g.moveTo(x+cw,y+e*.3);g.lineTo(x+e*.3,y+e*.3);g.lineTo(x+e*.3,y+ch);g.stroke();g.strokeStyle=css([70,38,16],.36*a);g.beginPath();g.moveTo(x+cw-e*.3,y);g.lineTo(x+cw-e*.3,y+ch-e*.3);g.lineTo(x,y+ch-e*.3);g.stroke();
    for(let i=0;i<3;i++){const u=R(),v=R(),s=(R()-.5)*.6,l=i!==1;g.lineWidth=Math.min(cw,ch)*(.05+.09*R());g.strokeStyle=css(l?[255,253,244]:[150,104,64],(l?.26:.16)*a);g.beginPath();g.moveTo(x+cw*u,y+ch*.06);g.bezierCurveTo(x+cw*(u+s),y+ch*.35,x+cw*(v-s),y+ch*.65,x+cw*v,y+ch*.94);g.stroke();}
    g.restore();x+=cw+b;});y+=ch+b;});g.restore();
}
class RoomGlassDoor extends RocSeeThrough{
  static getStubConfig(){return{room:''};}
  set roomCard(cfg){this._host=cfg;this._k=null;this._sync();} // the card it lies on: its rooms and their lights
  _model(S,lang,now,unit,demo){return rocGdModel(this._cfg,S,lang,now,unit,demo,this._host);}
  _says(o){return o.say;}
  _now(o,T,q){if(!T)return{a:o.a,c:o.c};const d=o.a-T.a;T.a=Math.abs(d)<.01?o.a:T.a+d*Math.min(1,q*3);if(o.on)T.c=rocWhMix(T.c,o.c,Math.min(1,q*3));return T;}
  _draw(g,w,h,m){
    const a=m.a;if(a<=.005)return;const X=rocGdBars(this._cfg.columns,2),Y=rocGdBars(this._cfg.rows,3),b=Math.max(0,Math.min(40,isFinite(parseFloat(this._cfg.bar))?parseFloat(this._cfg.bar):8))/100*w,css=rocWhCss,u=Math.min(w,h*.6);
    rocStGlow(g,w,h,h*.5,m.c,.42*a*m.glow);if(this._cfg.style==='blocks'){rocGdBlocks(g,w,h,X,Y,b||w*.012,m.c,a);return;}
    const W=w-b*(X.length-1),H=h-b*(Y.length-1);let y=0;g.save();
    const q=g.createRadialGradient(w*.5,h*.34,0,w*.5,h*.45,h*.72);q.addColorStop(0,css(rocWhMix(m.c,[255,250,235],.6),.94*a));q.addColorStop(.42,css(rocWhMix(m.c,[255,240,215],.12),.86*a));q.addColorStop(1,css(rocWhMix(m.c,[96,52,22],.5),.78*a));g.fillStyle=q;g.shadowColor=css(m.c,.55*a);g.shadowBlur=u*.05;
    const s=Math.max(.5,w*.006),R=rocWhRnd(7);
    Y.forEach(function(r){let x=0;X.forEach(function(c){const X0=x+s,Y0=y+s,cw=c*W-2*s,ch=r*H-2*s;g.fillStyle=q;g.beginPath();g.roundRect(X0,Y0,cw,ch,w*.012);g.fill();
      // old glass: no two panes alike, and a soft reflection across it
      g.save();g.shadowBlur=0;g.clip();const k=R()*.16,l=g.createLinearGradient(X0,Y0,X0+cw,Y0+ch);l.addColorStop(0,css([60,30,12],(.05+k)*a));l.addColorStop(.35+R()*.2,css([255,246,226],.16*a));l.addColorStop(.62,css([60,30,12],k*.6*a));l.addColorStop(1,css([40,20,10],.22*a));g.fillStyle=l;g.fillRect(X0,Y0,cw,ch);g.restore();
      x+=c*W+b;});y+=r*H+b;});g.restore();
  }
  _every(o,T){return T&&(T.a!==o.a)?40:2000;}
}
// the doors are tapped like a zone: the card makes one for each of them
function rocGdZones(c,tier){
  return(c.elements||[]).filter(function(e){return e&&e.card&&e.card.type==='custom:room-glass-door'&&e.card.room!=null&&e.card.room!==''&&e.card.tap!==false;}).map(function(e0){const e=tApply(e0,tier);
    return{id:'__door_'+e.id,top:e.top||'0',left:e.left,width:e.width,height:e.height||'20%',z_index:49,tap_action:{action:'switch-room',room:e.card.room},hold_action:{action:'none'}};}).filter(function(z){return z.left!==undefined&&z.width!==undefined;});
}
// ---- the network ----
function rocNwModel(c,S,lang,now,unit,demo){
  const T=lang==='cs'?{ok:'síť běží',off:'internet nejde',warn:'síť hlásí problém'}:{ok:'the network runs',off:'no internet',warn:'the network reports a problem'};
  const os=typeof c.online==='string'?S[c.online]:null,off=!demo&&c.online!==undefined&&(typeof c.online==='string'?!!os&&/^(off|disconnected|not_home|down)$/.test(os.state):!evalCond(c.online,S)),warn=!demo&&!off&&c.problem!==undefined&&!!evalCond(c.problem,S);
  // megabits a second of all of them; what is measured in something else counts as it is
  let mb=0;[].concat(c.traffic||[]).forEach(function(id){const s=S[id],v=rocHcNum(s&&s.state),u=String(s&&s.attributes&&s.attributes.unit_of_measurement||'').toLowerCase();if(rocWhGone(s)||!isFinite(v))return;mb+=Math.max(0,v)*(/^gb/.test(u)?1000:/^k(b|ib)/.test(u)?.001:/^(b|bit|bits|byte|bytes)\/s/.test(u)?1e-6:1)*(/(^|[kmg]i?)b(yte)?s?\/s/.test(u)&&/B\/s/.test(String(s.attributes.unit_of_measurement))?8:1);});
  const top=rocHcNum(c.traffic_max)>0?rocHcNum(c.traffic_max):100,act=demo?.7:c.traffic?Math.max(.06,Math.min(1,Math.log(1+mb)/Math.log(1+top))):.3;
  return{na:false,off:off,warn:warn,act:Math.round(act*20)/20,say:off?T.off:warn?T.warn:T.ok,glow:rocStPc(c.glow,50)/50};
}
class RoomNetwork extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{};return{online:Object.keys(s).filter(function(i){return/^binary_sensor\..*(internet|wan|8_8_8_8)/.test(i);}).sort()[0]||''};}
  _model(S,lang,now,unit,demo){return rocNwModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _draw(g,w,h,m,t){
    const n=Math.max(1,Math.min(48,Math.round(rocHcNum(this._cfg.columns)||12))),k=Math.max(1,Math.min(8,Math.round(rocHcNum(this._cfg.rows)||2))),sx=w/n,sy=h/k,s=Math.max(.7,Math.min(sx*.34,sy*.3)),c=m.off?[255,80,70]:[90,255,150],R=rocWhRnd(4),pu=m.off?.55+.45*Math.sin(t*3.2):1;
    rocStGlow(g,w,h,h/2,c,(m.off?.4*pu:.14+.1*m.act)*m.glow);
    for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=R(),b=R(),x=sx*(i+.5),y=sy*(j+.5)+(k<3?(i%2?1:-1)*sy*.1:0),am=m.warn&&i===n-2&&j===k-1,
      // each light has its own rhythm; the more goes through, the faster and the more of them
      on=m.off||am?1:b>.25+.55*m.act?.28:Math.sin(t*(2+a*6+m.act*(8+a*26))+b*40)>-.1?1:.18,q=am?[255,170,60]:c;
      rocWhBlob(g,q,x,y,s*3.4,s*3.4,.75*on*pu);g.fillStyle=rocWhCss(rocWhMix(q,[255,255,255],.6),(.25+.75*on)*pu);g.fillRect(x-s*.5,y-s*.5,s,s);}
  }
  _every(o){return o.off?60:50;}
}
// ---- the switchboard ----
function rocPwModel(c,S,lang,now,unit,demo){
  const s=c.power?S[c.power]:null,w=rocWhGone(s)?NaN:rocPcW(s),over=!demo&&c.overload!==undefined&&!!evalCond(c.overload,S),hi=c.high!==undefined?!!evalCond(c.high,S):null,v=demo&&!isFinite(w)?1240:w,kw=Math.abs(v)>=1000;
  return{na:!isFinite(v),num:!isFinite(v)?'':kw?rocHcFmt(lang,v/1000,1):String(Math.round(v)),unit:kw?'kW':'W',over:over,c:over?[255,80,70]:hi===null?[170,205,255]:hi?[255,125,105]:[110,230,150],glow:rocStPc(c.glow,50)/50,say:over?(lang==='cs'?'přetížení':'overload'):''};
}
class RoomPower extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{};return{power:Object.keys(s).filter(function(i){return/^sensor\..*(total|main|hlavni|grid).*power$/.test(i);}).sort()[0]||''};}
  _model(S,lang,now,unit,demo){return rocPwModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.na?'':(o.say?o.say+', ':'')+o.num+' '+o.unit;}
  _draw(g,w,h,m,t){
    if(m.na)return;const pu=m.over?.6+.4*Math.sin(t*4):1,F='600 ',f=m.font||'sans-serif',css=rocWhCss;rocStGlow(g,w,h,h/2,m.c,.3*pu*m.glow);
    const fs=h*.62,f1=F+fs.toFixed(1)+'px '+f,f2='500 '+(fs*.66).toFixed(1)+'px '+f;g.save();g.textAlign='left';g.textBaseline='alphabetic';g.font=f1;const a=g.measureText(m.num).width;g.font=f2;const b=g.measureText(m.unit).width,sp=fs*.16,z=Math.min(1,w*.94/(a+b+sp)),tot=a+b+sp;
    g.translate(w/2,h/2);g.scale(z,z);g.globalAlpha=pu;g.shadowColor=css(m.c,.9);g.shadowBlur=fs*.42;g.fillStyle=css(rocWhMix(m.c,[255,255,255],.72));g.font=f1;g.fillText(m.num,-tot/2,fs*.36);g.font=f2;g.fillText(m.unit,-tot/2+a+sp,fs*.36);g.restore();
  }
  _every(o){return o.over?60:5000;}
}
// ---- the lock ----
// when something last happened to an entity: an event says it in its state, the rest when it turned on (pure)
function rocLkAt(id,S,act){const s=id?S[id]:null;if(rocWhGone(s))return NaN;if(/^(event|button|input_button)\./.test(id)||/^\d{4}-\d\d-\d\dT/.test(s.state))return Date.parse(s.state);return(act||/^(on|unlocked|open|ringing)$/).test(s.state)?Date.parse(s.last_changed):NaN;}
// a battery that runs low: a number in %, or the word of the lock for it (pure)
function rocLkLow(s,below){if(rocWhGone(s))return false;const n=rocHcNum(s.state);return isFinite(n)?n<=(rocHcNum(below)>0?rocHcNum(below):20):/^(low|very_low|critical|poweroff|empty|on)$/i.test(s.state);}
function rocLkModel(c,S,lang,now,unit,demo){
  const T=lang==='cs'?{un:'odemčeno',lo:'zamčeno',open:'právě odemčeno',bell:'někdo zvoní',jam:'zámek se zasekl',bad:'zámek hlásí problém',bat:'v zámku dochází baterie'}:{un:'unlocked',lo:'locked',open:'just unlocked',bell:'somebody rings',jam:'the lock is jammed',bad:'the lock reports a problem',bat:'the battery of the lock runs low'},H=(rocHcNum(c.hold)>0?rocHcNum(c.hold):60)*1000;
  const age=function(l,a){const t=Math.max.apply(null,[].concat(l||[]).map(function(id){const v=rocLkAt(id,S,a);return isFinite(v)?v:-Infinity;}).concat(-Infinity));return now-t;},u=age(c.unlocked),b=age(c.doorbell),ls=c.lock?S[c.lock]:null,l=rocWhGone(ls)?'':ls.state,
    al=age(c.alarm),AH=Math.max(H,6e5),bad=c.problem!==undefined&&!!evalCond(c.problem,S),low=rocLkLow(c.battery&&S[c.battery],c.battery_below);
  const st=demo?(Math.floor(now/4000)%2?'bell':'open'):b>=-5000&&b<H&&b<=u?'bell':u>=-5000&&u<H?'open':/jam/.test(l)?'jam':bad||al>=-5000&&al<AH?'bad':low?'bat':/^(unlocked|open)$/.test(l)?'un':/^locked$/.test(l)?'lo':'';
  const until=demo?(Math.floor(now/4000)+1)*4000:st==='bell'?now-b+H:st==='open'?now-u+H:st==='bad'&&!bad?now-al+AH:0;
  return{na:!st,st:st,until:until,say:T[st]||'',c:{bell:[255,200,110],open:[80,170,255],un:[255,170,80],jam:[255,80,70],bad:[255,80,70],bat:[255,80,70],lo:[90,225,140]}[st]||[80,170,255],a:{bell:1,open:1,un:.8,jam:1,bad:1,bat:.85,lo:.34}[st]||0,glow:rocStPc(c.glow,50)/50};
}
class RoomLock extends RocSeeThrough{
  static getStubConfig(h){const s=(h&&h.states)||{};return{lock:Object.keys(s).filter(function(i){return i.indexOf('lock.')===0;}).sort()[0]||''};}
  _reach(w,h){const r=Math.max(w,h*.4)*1.5;return[[r,r*.8]];}
  _model(S,lang,now,unit,demo){return rocLkModel(this._cfg,S,lang,now,unit,demo);}
  _says(o){return o.say;}
  _draw(g,w,h,m,t){
    if(!m.a)return;const bell=m.st==='bell',pu=bell?.6+.4*Math.sin(t*5):m.st==='jam'||m.st==='bad'?.6+.4*Math.sin(t*4):m.st==='bat'?.72+.28*Math.sin(t*1.3):1,r=Math.max(w,h*.4)*1.45,css=rocWhCss,s=Math.min(w/5.2,h/11);
    g.globalCompositeOperation='screen';rocWhBlob(g,m.c,w/2,h*.34,r,r*1.25,.6*m.a*pu*m.glow);
    if(bell)for(let i=0;i<2;i++){const p=(t*.7+i/2)%1;g.beginPath();g.ellipse(w/2,h*.34,r*.2+r*.7*p,(r*.2+r*.7*p)*1.1,0,0,7);g.lineWidth=Math.max(1,s*.5);g.strokeStyle=css(m.c,.5*Math.sin(Math.PI*p));g.stroke();}
    g.globalCompositeOperation='source-over';g.fillStyle=css(rocWhMix(m.c,[255,255,255],.7),m.a*pu);
    if(m.st==='lo'){g.beginPath();g.arc(w/2,h*.12,s*.7,0,7);g.fill();return;}
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){g.beginPath();g.arc(w/2+(i-1)*w*.27,h*(.12+.13*j),s*.55,0,7);g.fill();}
  }
  _every(o){return o.st==='bell'||o.st==='jam'||o.st==='bad'?50:o.st==='bat'?90:3000;}
}
[['room-glass-door',RoomGlassDoor],['room-network',RoomNetwork],['room-power',RoomPower],['room-lock',RoomLock]].forEach(function(x){if(!customElements.get(x[0]))customElements.define(x[0],x[1]);ROC_SEE.push(x[0]);});
