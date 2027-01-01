// ---- A water heater on the photo (v8.28.0) ---------------------------------------------------------------
// `custom:room-water-heater`, a small card for `elements:` like the TV: a glass in the front of the boiler, and behind it the
// water as it is. Hot water floats on top and the cold one lies below, so where they meet says how much hot water is left. The
// number of showers as drops, what heats (the coil and the fan of a heat pump, or the rod with a bolt) and until when.
// `entity`: a water_heater or a temperature · `low` / `full`: the temperatures without and full of hot water · `heating`,
// `heat_pump`, `power` + `element_above`, `showers`, `ready`, `hygiene`, `drawing`, `errors` · `dial` / `fan`: [x, y, r] in % of
// the box, a thermometer and a fan on the photo. A heater knows one temperature: where hot and cold meet is worked out from it.
const ROC_WH_TAG='room-water-heater';
const ROC_WH_STR={en:{until:'until {t}',err:'fault'},cs:{until:'do {t}',err:'porucha'}};
function rocWhGone(s){return!s||s.state==='unavailable'||s.state==='unknown'||s.state==='';}
// three numbers, or nothing (pure)
function rocWhSpot(v){const a=Array.isArray(v)&&v.length===3?v.map(function(x){return parseFloat(x);}):null;return a&&a.every(isFinite)&&a[2]>0?a:null;}
// what the picture shows, from the states (pure). lang: the language, now: ms, demo: the studio shows it heating
function rocWhModel(c,S,lang,now,unit,demo){
  const st=c.entity?S[c.entity]:null,at=st&&st.attributes||{},F=/F/.test(String(at.unit_of_measurement||at.temperature_unit||unit||'')),C=function(v){return F?(v-32)/1.8:v;},N=function(v,d){const n=rocHcNum(v);return isFinite(n)?n:d;};
  const raw=rocWhGone(st)?NaN:N(at.current_temperature,N(st.state,NaN)),na=!isFinite(raw)&&!demo,T=na?30:C(isFinite(raw)?raw:(F?113:45)),lo=C(N(c.low,F?100:38)),fu=C(N(c.full,F?131:55));
  const hs=c.heating?S[c.heating]:null,on=!!demo||(c.heating?!!hs&&/^(on|heating)$/.test(hs.state):!!st&&(st.state==='heating'||at.hvac_action==='heating'));
  const ps=c.power?S[c.power]:null,pw=rocWhGone(ps)?NaN:rocPcW(ps),pump=c.heat_pump===true,strong=isFinite(pw)&&pw>N(c.element_above,800),T2=ROC_WH_STR[lang]||ROC_WH_STR.en;
  const sh=c.showers&&!rocWhGone(S[c.showers])?N(S[c.showers].state,NaN):NaN,rd=c.ready&&!rocWhGone(S[c.ready])?Date.parse(S[c.ready].state):NaN;
  const es=c.errors?S[c.errors]:null,err=!rocWhGone(es)&&(rocHcNum(es.state)>0||es.state==='on');
  return{T:T,num:na?'–':String(Math.round(isFinite(raw)?raw:(F?113:45))),na:na,f:na?0:Math.max(0,Math.min(1,(T-lo)/Math.max(1,fu-lo))),on:on,pump:pump,hp:on&&pump,el:on&&(!pump||strong),
    sh:!na&&isFinite(sh)?Math.max(0,Math.min(6,Math.round(sh))):null,shm:Math.max(1,Math.min(6,Math.round(N(c.showers_max,3)))),hyg:!!(c.hygiene&&S[c.hygiene]&&S[c.hygiene].state==='on'),draw:!on&&c.drawing!==undefined&&!!evalCond(c.drawing,S),err:err,
    note:err?T2.err:on&&isFinite(rd)&&rd>now?T2.until.replace('{t}',rocO2Time(lang,rd)):'',bow:N(c.bow,6),glow:Math.max(0,Math.min(100,N(c.glow,50)))/50,text:c.temperature!==false};
}
const ROC_WH_COLD=[[5,20,64],[22,92,190]],ROC_WH_MID=[120,62,150];
function rocWhMix(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
function rocWhCss(c,a){return'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+(a==null?1:+a.toFixed(3))+')';}
function rocWhHot(T,hyg){const s=[[36,[84,140,190]],[42,[226,160,84]],[48,[246,130,46]],[54,[240,82,32]],[62,[222,42,38]]];if(hyg)return[226,76,190];let i=0;while(i<s.length-2&&T>s[i+1][0])i++;return rocWhMix(s[i][1],s[i+1][1],Math.max(0,Math.min(1,(T-s[i][0])/(s[i+1][0]-s[i][0]))));}
function rocWhRnd(n){let s=n*9301+49297;return function(){s=(s*9301+49297)%233280;return s/233280;};}
// two seamless textures, made once: veins of light as in moving water, and soft clouds
let rocWhTx=null;const rocWhTc={};
function rocWhTint(tx,c){const k=c.map(function(v){return Math.round(v/8)*8;}).join();let e=rocWhTc[k];if(!e){const q=document.createElement('canvas');q.width=tx.width;q.height=tx.height;const g=q.getContext('2d');g.drawImage(tx,0,0);g.globalCompositeOperation='source-in';g.fillStyle='rgb('+k+')';g.fillRect(0,0,q.width,q.height);const ks=Object.keys(rocWhTc);if(ks.length>24)delete rocWhTc[ks[0]];e=rocWhTc[k]=q;}return e;}
function rocWhTex(){
  if(rocWhTx)return rocWhTx;const N=192,mk=function(fn){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),d=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=Math.max(0,Math.min(1,fn(x/N*2*Math.PI,y/N*2*Math.PI))),i=(y*N+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=v*255;}g.putImageData(d,0,0);return c;};
  const S=Math.sin,f=function(x,y,o){const a=x+1.1*S(y*2+o)+.6*S(x*2+y+o*2),b=y+1.0*S(x*2-o)+.55*S(y*3-x+o);return S(a*2+S(b*2+o))*.5+S(b*3+S(a+2*o)*1.4)*.32+S((a+b)*2+o*3)*.28;};
  rocWhTx={vein:mk(function(x,y){const v=1-Math.abs(f(x,y,1.3))*1.7,w=1-Math.abs(f(y,x,4.1))*2.1;return Math.pow(Math.max(0,v),3.2)*.8+Math.pow(Math.max(0,w),4)*.5;}),cloud:mk(function(x,y){return .5+.5*f(x,y,2.7);}),spot:mk(function(x,y){const d=Math.hypot(x/Math.PI-1,y/Math.PI-1);return d<1?Math.pow(Math.cos(d*Math.PI/2),2.2):0;})};
  return rocWhTx;
}
function rocWhTile(g,tx,x,y,w,h,sc,ox,oy,a){const k=sc/tx.width,p=g.createPattern(tx,'repeat');g.save();g.globalAlpha=a;g.translate(ox,oy);g.scale(k,k);g.fillStyle=p;g.fillRect((x-ox)/k,(y-oy)/k,w/k,h/k);g.restore();}
// a soft spot of light, the brush for everything that has no edge
function rocWhBlob(g,c,x,y,rx,ry,a){const t=rocWhTint(rocWhTex().spot,c);g.globalAlpha=Math.max(0,Math.min(1,a));g.drawImage(t,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=1;}
// the picture of one moment (pure drawing). w, h: the glass in px, o: the model, t: seconds
function rocWhDraw(g,w,h,o,t){
  const B=(o.bow==null?6:o.bow)/100*h,bow=function(y){return B*(1-y/h*1.05);},X=function(s){return w/2+s*w/2;},Y=function(y,s){return y-bow(y)*(1-s*s);};
  const r=w*.17,hot=rocWhHot(o.T,o.hyg),f=o.f,yb=h*(.035+.93*f),on=o.on,el=!!(on&&o.el),hp=!!(on&&o.hp);
  const line=function(y,wav){g.beginPath();for(let i=0;i<=24;i++){const s=i/12-1,x=X(s),yy=Y(y,s)+(wav?wav(s):0);i?g.lineTo(x,yy):g.moveTo(x,yy);}};
  const glass=function(k){const a=k||0;g.beginPath();g.moveTo(X(-1)+a,Y(r,-1));for(let i=0;i<=20;i++){const s=i/10-1,e=Math.pow(Math.abs(s),6)*r*.62;g.lineTo(X(s*(1-a*2/w)),Y(a+e,s));}g.lineTo(X(1)-a,Y(h-r,1));for(let i=20;i>=0;i--){const s=i/10-1,e=Math.pow(Math.abs(s),6)*r*.62;g.lineTo(X(s*(1-a*2/w)),Y(h-a-e,s));}g.closePath();};
  // the light it throws on the wall and its own body
  const gl=(.10+.16*f+(on?.16+.05*Math.sin(t*1.7):0)+(o.hyg?.15:0))*(o.glow==null?1:o.glow),cy=yb*.5;
  let q=g.createRadialGradient(w/2,cy,w*.25,w/2,cy,h*.86);q.addColorStop(0,rocWhCss(hot,gl));q.addColorStop(.45,rocWhCss(hot,gl*.38));q.addColorStop(1,rocWhCss(hot,0));
  g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(-w,-h*.35,w*3,h*1.7);g.globalCompositeOperation='source-over';
  // a dark frame sunk into the sheet
  g.save();glass(-w*.045);g.fillStyle='rgba(6,9,16,.92)';g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=w*.06;g.fill();g.restore();
  g.save();glass(-w*.012);g.lineWidth=Math.max(1,w*.012);g.strokeStyle='rgba(150,170,210,.30)';g.stroke();g.restore();
  g.save();glass(-w*.052);g.lineWidth=Math.max(1,w*.018);q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(120,140,175,.35)');q.addColorStop(.75,'rgba(214,228,255,.75)');q.addColorStop(1,'rgba(120,140,175,.3)');g.strokeStyle=q;g.stroke();g.restore();
  g.save();glass(0);g.clip();
  // water: hot above, cold below, and the layer where they meet
  const sft=(on?.16:.085)*h,y0=yb-sft,y1=yb+sft,cl=function(v){return Math.max(0,Math.min(1,v/h));};
  q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,rocWhCss(rocWhMix(hot,[255,220,150],.30)));
  if(f<.985){const a=cl(y0),b=Math.max(a+.001,cl(yb)),d=Math.max(b+.001,cl(y1));q.addColorStop(a*.55,rocWhCss(hot));q.addColorStop(a,rocWhCss(rocWhMix(hot,[110,20,40],.28)));q.addColorStop(b,rocWhCss(rocWhMix(hot,ROC_WH_MID,.72)));if(d<1)q.addColorStop(d,rocWhCss(rocWhMix(ROC_WH_COLD[1],hot,on?.16:0)));q.addColorStop(1,rocWhCss(rocWhMix(ROC_WH_COLD[0],hot,on?.18:0)));}
  else{q.addColorStop(.5,rocWhCss(hot));q.addColorStop(1,rocWhCss(rocWhMix(hot,[70,8,24],.62)));}
  g.fillStyle=q;g.fillRect(0,-B-2,w,h+B+4);
  // the water moves: clouds of warmer and colder water, and veins of light in it
  const X2=rocWhTex(),v1=on?(el?1.9:1.25):.35;
  g.globalCompositeOperation='multiply';g.save();rocWhTile(g,rocWhTint(X2.cloud,[24,16,40]),0,-B,w,h+B*2,w*1.5,Math.sin(t*.13)*w*.2,-t*h*.022*v1,.44);g.restore();
  g.globalCompositeOperation='screen';
  g.save();g.beginPath();g.rect(0,-B-2,w,Math.max(0,yb+sft*.3)+B);g.clip();rocWhTile(g,rocWhTint(X2.vein,rocWhMix(hot,[255,236,180],.62)),0,-B,w,h+B*2,w*1.25,Math.sin(t*.17)*w*.14,-t*h*.03*v1,on?.34:.24);rocWhTile(g,rocWhTint(X2.vein,rocWhMix(hot,[255,236,180],.4)),0,-B,w,h+B*2,w*.82,-t*w*.016,-t*h*.05*v1,.15);g.restore();
  if(f<.985)for(let i=0;i<12;i++){const a0=yb+sft*(.1+i*.14),a1=i<11?sft*.14:h;g.save();g.beginPath();g.rect(0,a0,w,a1+.5);g.clip();rocWhTile(g,rocWhTint(X2.vein,on?[255,170,130]:[70,150,255]),0,-B,w,h+B*2,w*1.05,t*w*.012,-t*h*.018*v1,(on?.24:.22)*(i+1)/12);g.restore();}
  // where hot and cold meet: two thin moving waves
  if(f<.985&&f>.02)for(let i=0;i<2;i++){g.save();line(yb+i*h*.018,function(s){return Math.sin(s*4+t*(i?-.9:.7)+i*2)*h*.0085*(on?1.8:1)+Math.sin(s*9+t*1.3)*h*.003;});g.lineWidth=Math.max(1,h*(i?.006:.009));g.strokeStyle=i?'rgba(150,190,255,.26)':'rgba(255,206,178,.50)';g.shadowColor='rgba(255,190,170,.8)';g.shadowBlur=w*.05;g.stroke();g.restore();}
  // warm water rising from the coil
  const yc=h*.90;
  if(hp)for(let i=0;i<8;i++){const ph=(t*.16+i/8)%1,sx=((i*.37+.13)%1)*1.3-.65,al=Math.sin(Math.PI*ph)*.25;
      for(let k=0;k<6;k++){const y=yc-(yc-yb*.30)*ph+k*h*.038,s1=sx*(1-.25*ph)+Math.sin(y/h*9+t*1.1+i*2)*.10;rocWhBlob(g,[255,168,96],X(s1),y,w*(.115-.008*k),h*.050,al*(1-k/6.5));}}
  if(el)for(let i=0;i<9;i++){const ph=(t*.46+i/9)%1,sx=(i%3-1)*.13,al=Math.sin(Math.PI*Math.min(1,ph*1.15+.05))*.50;
      for(let k=0;k<5;k++){const y=h*.66-(h*.66-h*.06)*ph+k*h*.030,sp=1+2.6*ph*ph,s1=sx*sp+Math.sin(y/h*17+t*3.1+i*2)*.055*(1+ph);rocWhBlob(g,[255,226,140],X(s1),y,w*(.085+.05*ph),h*.040,al*(1-k/5.5));}}
  // cold water coming in from below while somebody takes hot water
  const dr=o.draw===true?1:(o.draw||0);
  if(dr>0)for(let i=0;i<7;i++){const ph=(t*.42+i/7)%1,a=i*.95+t*1.3;
      for(let k=0;k<9;k++){const u=k/9,s1=Math.sin(a+u*2.6)*(.12+.66*u),y=h*.97-u*(h*.93-yb)*(.4+.6*ph);rocWhBlob(g,[120,205,255],X(s1),y,w*.085,h*.030,.34*dr*Math.sin(Math.PI*ph)*(1-.5*u));}}
  g.globalCompositeOperation='source-over';
  // two ways of heating, drawn as they are: the heat pump's coil round the tank, and the rod in the middle of the water
  g.lineCap='round';g.lineJoin='round';const tw=h*.0185,turns=4,rx=w*.39,ry=h*.022,y0c=h*.968,ys=h*.044,cp=function(a){return[w/2+Math.cos(a)*rx,y0c-a/(2*Math.PI)*ys+Math.sin(a)*ry-bow(y0c)*.9];};
  const seg=function(a,b,col,lw,dx,dy){g.beginPath();const n=18;for(let k=0;k<=n;k++){const p=cp(a+(b-a)*k/n);k?g.lineTo(p[0]+dx,p[1]+dy):g.moveTo(p[0]+dx,p[1]+dy);}g.lineWidth=lw;g.strokeStyle=col;g.stroke();};
  const fire=function(c,y,r,a){q=g.createRadialGradient(w/2,y,0,w/2,y,r);q.addColorStop(0,rocWhCss(c,a));q.addColorStop(1,rocWhCss(c,0));g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(0,-B,w,h+B*2);g.globalCompositeOperation='source-over';};
  const coil=function(side){for(let i=0;i<turns;i++){const a=(side?0:Math.PI)+i*2*Math.PI,b=a+Math.PI,br=.62+.38*Math.sin(t*1.5-i*1.1-side*.5),c=hp?rocWhMix([186,62,20],[255,140,56],br):[126,138,160],dk=rocWhMix(c,[10,10,26],side?.45:.72);
      g.save();if(hp&&side){g.shadowColor='rgba(255,120,44,.9)';g.shadowBlur=w*.085;}seg(a,b,rocWhCss(dk),tw*(side?1:.8),0,0);g.shadowBlur=0;
      seg(a,b,rocWhCss(side?c:rocWhMix(c,[10,10,26],.5)),tw*(side?.62:.42),0,-tw*.10);
      if(side)seg(a+.35,b-.55,hp?'rgba(255,232,190,'+(.35+.45*br).toFixed(2)+')':'rgba(226,236,255,.55)',tw*.2,-tw*.05,-tw*.24);g.restore();}};
  const rod=function(){const a=w*.085,y1=h*.975,y2=h*.655,p=function(){g.beginPath();g.moveTo(w/2-a,y1);g.lineTo(w/2-a,y2+a);g.arc(w/2,y2+a,a,Math.PI,0);g.lineTo(w/2+a,y1);},fl=.90+.10*Math.sin(t*9)*Math.sin(t*5.3);
      g.save();if(el){g.shadowColor='rgba(255,196,70,1)';g.shadowBlur=w*.20;}p();g.lineWidth=h*.027;g.strokeStyle=el?'rgb(255,120,30)':'rgba(40,48,66,.95)';g.stroke();if(el){g.stroke();g.shadowBlur=0;}
      p();g.lineWidth=h*.018;g.strokeStyle=el?'rgb(255,206,92)':'rgba(112,124,148,.95)';g.stroke();p();g.lineWidth=h*.008;g.strokeStyle=el?'rgba(255,253,238,'+fl.toFixed(2)+')':'rgba(196,208,232,.7)';g.stroke();g.restore();};
  if(hp)fire([255,112,44],h*.90,w*.62,.34*(.9+.1*Math.sin(t*1.5)));
  if(el)fire([255,190,84],h*.80,w*.80,.72*(.94+.06*Math.sin(t*8)));
  if(o.pump)coil(0);rod();if(o.pump)coil(1);
  // bubbles
  const R=rocWhRnd(7),n=on?(el?46:16):9;
  for(let i=0;i<n;i++){const a=R(),b=R(),c=R(),sp=(on?(el?.34:.10):.018)*(.6+b),ph=(t*sp+c)%1,y=(el&&i%3?h*.66:on?yc:h*.95)-((el&&i%3?h*.66:on?yc:h*.93)-h*.05)*ph,s=(a*1.7-.85)*(el&&i%3?(.18+.9*ph):1)+Math.sin(t*(.7+b)+i)*.03,rr=w*(.006+.011*b)*(on?1:.75),al=(on?.62:.34)*Math.sin(Math.PI*Math.min(1,ph*1.04));
    g.beginPath();g.arc(X(s),Y(y,s),rr,0,7);g.fillStyle='rgba(255,246,230,'+(al*.30).toFixed(3)+')';g.fill();g.lineWidth=Math.max(.5,rr*.3);g.strokeStyle='rgba(255,250,240,'+(al*.8).toFixed(3)+')';g.stroke();g.beginPath();g.arc(X(s)-rr*.35,Y(y,s)-rr*.35,rr*.28,0,7);g.fillStyle='rgba(255,255,255,'+al.toFixed(3)+')';g.fill();}
  // the roundness of the tank and the reflections of the glass
  q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(2,5,16,.66)');q.addColorStop(.2,'rgba(2,5,16,.16)');q.addColorStop(.55,'rgba(2,5,16,0)');q.addColorStop(.86,'rgba(2,5,16,.10)');q.addColorStop(1,'rgba(2,5,16,.5)');g.fillStyle=q;g.fillRect(0,-B-2,w,h+B+4);
  q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(2,5,16,.42)');q.addColorStop(.07,'rgba(2,5,16,0)');q.addColorStop(.93,'rgba(2,5,16,0)');q.addColorStop(1,'rgba(2,5,16,.5)');g.fillStyle=q;g.fillRect(0,-B-2,w,h+B+4);
  g.globalCompositeOperation='screen';q=g.createLinearGradient(w*.70,0,w*.93,0);q.addColorStop(0,'rgba(200,222,255,0)');q.addColorStop(.55,'rgba(210,228,255,.24)');q.addColorStop(.72,'rgba(210,228,255,.07)');q.addColorStop(1,'rgba(200,222,255,0)');g.fillStyle=q;g.fillRect(w*.7,-B,w*.23,h+B*2);
  q=g.createLinearGradient(w*.05,0,w*.14,0);q.addColorStop(0,'rgba(200,222,255,0)');q.addColorStop(.5,'rgba(200,222,255,.13)');q.addColorStop(1,'rgba(200,222,255,0)');g.fillStyle=q;g.fillRect(w*.05,-B,w*.09,h+B*2);
  g.globalCompositeOperation='source-over';if(o.na){g.fillStyle='rgba(14,18,27,.72)';g.fillRect(0,-B-2,w,h+B+4);}g.restore();
  // what it says: the temperature, the showers, when it is done
  const F=o.font||'sans-serif',fs=w*.40;
  g.save();g.textAlign='center';g.textBaseline='alphabetic';g.shadowColor='rgba(20,6,0,.75)';g.shadowBlur=w*.07;g.shadowOffsetY=w*.008;g.fillStyle='#fff';
  if(o.text!==false){g.font='600 '+fs.toFixed(1)+'px '+F;const s1=o.num!=null?o.num:String(Math.round(o.T)),wd=g.measureText(s1).width,ty=h*.235;g.fillText(s1,w*.48,ty);g.font='500 '+(fs*.62).toFixed(1)+'px '+F;g.textAlign='left';if(!o.na)g.fillText('°',w*.48+wd/2+fs*.02,ty-fs*.17);}
  if(o.sh!=null){const m=Math.max(o.shm||3,o.sh),d=w*.085,gp=w*.165,x0=w/2-(m-1)*gp/2;for(let i=0;i<m;i++){const x=x0+i*gp,y=h*.325,k=i<o.sh;g.beginPath();g.moveTo(x,y-d*1.05);g.bezierCurveTo(x+d*.25,y-d*.5,x+d*.72,y-d*.12,x+d*.72,y+d*.30);g.arc(x,y+d*.30,d*.72,0,Math.PI);g.bezierCurveTo(x-d*.72,y-d*.12,x-d*.25,y-d*.5,x,y-d*1.05);g.closePath();if(k){g.fillStyle='rgba(255,255,255,.95)';g.fill();}else{g.lineWidth=Math.max(1,w*.014);g.strokeStyle='rgba(255,255,255,.55)';g.stroke();}}}
  if(o.note){const nf=w*.145,y=h*.575,ic=nf*.92;g.font='600 '+nf.toFixed(1)+'px '+F;g.textAlign='left';const nw=g.measureText(o.note).width,tot=nw+ic*1.15,x0=w/2-tot/2;g.fillStyle='rgba(255,255,255,.97)';g.fillText(o.note,x0+ic*1.15,y);rocWhSign(g,o.err?'err':el?'rod':'fan',x0+ic*.42,y-nf*.35,ic*.5,t);}
  g.restore();
}
// what heats: a turning fan, or a bolt
function rocWhSign(g,k,x,y,r,t){g.save();g.translate(x,y);g.shadowBlur=0;
  if(k==='err'){g.beginPath();g.moveTo(0,-r);g.lineTo(r*1.05,r*.85);g.lineTo(-r*1.05,r*.85);g.closePath();g.fillStyle='#ff6b5e';g.fill();g.fillStyle='#fff';g.fillRect(-r*.11,-r*.38,r*.22,r*.68);g.fillRect(-r*.11,r*.42,r*.22,r*.22);}
  else if(k==='rod'){g.scale(r,r);g.beginPath();g.moveTo(.18,-1.05);g.lineTo(-.62,.14);g.lineTo(-.04,.14);g.lineTo(-.2,1.05);g.lineTo(.62,-.2);g.lineTo(.05,-.2);g.closePath();g.fillStyle='#ffe07a';g.fill();}
  else{g.rotate(t*3.2);g.fillStyle='#bfe6ff';for(let i=0;i<3;i++){g.rotate(Math.PI*2/3);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-r*.15,-r*.55,r*.05,-r*1.05,r*.55,-r*.95);g.bezierCurveTo(r*.85,-r*.6,r*.5,-r*.2,0,0);g.fill();}g.beginPath();g.arc(0,0,r*.2,0,7);g.fill();}
  g.restore();}
// the fan of the heat pump, in the sheet below the glass: it turns while the pump works and draws air in
function rocWhFan(g,x,y,r,o,t){
  const hp=!!(o.on&&o.hp);g.save();g.translate(x,y);g.scale(.92,1);
  let q=g.createLinearGradient(-r,-r,r,r);q.addColorStop(0,'#10141d');q.addColorStop(1,'#a3b2cd');g.beginPath();g.arc(0,0,r*1.14,0,7);g.fillStyle=q;g.fill();
  g.beginPath();g.arc(0,0,r,0,7);q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,hp?'#12324d':'#0e131c');q.addColorStop(1,hp?'#081a2b':'#06090f');g.fillStyle=q;g.fill();
  g.save();g.rotate(hp?t*7.5:.4);for(let n=hp?3:0;n>=0;n--){g.save();g.rotate(-n*.15);g.globalAlpha=n?.16:1;for(let i=0;i<5;i++){g.rotate(Math.PI*2/5);g.beginPath();g.moveTo(r*.14,0);g.bezierCurveTo(r*.1,-r*.45,r*.28,-r*.85,r*.68,-r*.66);g.bezierCurveTo(r*.78,-r*.4,r*.5,-r*.12,r*.14,0);g.fillStyle=hp?'#9fd6ff':'#66748f';g.fill();}g.restore();}g.restore();
  g.beginPath();g.arc(0,0,r*.2,0,7);g.fillStyle=hp?'#dff3ff':'#8b99b4';g.fill();
  g.strokeStyle='rgba(6,10,18,.75)';g.lineWidth=Math.max(.5,r*.055);for(let i=1;i<3;i++){g.beginPath();g.arc(0,0,r*(.34+.3*i),0,7);g.stroke();}
  if(hp){g.globalCompositeOperation='screen';q=g.createRadialGradient(0,0,r*.5,0,0,r*2.3);q.addColorStop(0,'rgba(90,180,255,.30)');q.addColorStop(1,'rgba(90,180,255,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r*2.3,0,7);g.fill();
    g.lineCap='round';for(const sd of[-1,1])for(let i=0;i<3;i++){const ph=(t*.55+i/3+(sd>0?.17:0))%1,yy=(i-1)*r*.55;for(let k=0;k<8;k++){const d=r*(1.35+2.5*(1-ph)+k*.13),a=Math.sin(Math.PI*ph)*(1-k/8)*.75;if(d>r*3.9)continue;rocWhBlob(g,[130,205,255],sd*d,yy*(1+.28*(d/r-1.3))+Math.sin(d/r*2+i)*r*.07,r*.16,r*.085,a);}}}
  g.restore();
}
// the round thermometer: its needle is right too
function rocWhDial(g,x,y,r,o,t){
  const lo=20,hi=70,A0=Math.PI*.78,A1=Math.PI*2.22,p=Math.max(0,Math.min(1,(o.T-lo)/(hi-lo))),a=A0+(A1-A0)*p,c=rocWhHot(o.T,o.hyg);
  g.save();g.translate(x,y);g.scale(.80,1);
  g.beginPath();g.arc(0,0,r*1.16,0,7);let q=g.createLinearGradient(-r,0,r,0);q.addColorStop(0,'#161b26');q.addColorStop(.7,'#8d9cb8');q.addColorStop(1,'#2a3140');g.fillStyle=q;g.fill();
  g.beginPath();g.arc(0,0,r,0,7);q=g.createRadialGradient(r*.2,-r*.25,r*.1,0,0,r);q.addColorStop(0,'#eef3ff');q.addColorStop(1,'#aab8d4');g.fillStyle=q;g.fill();
  g.lineWidth=r*.17;g.beginPath();g.arc(0,0,r*.76,A0,A1);g.strokeStyle='rgba(40,52,80,.28)';g.stroke();g.beginPath();g.arc(0,0,r*.76,A0,a);g.strokeStyle=rocWhCss(c);g.stroke();
  g.lineCap='round';g.lineWidth=r*.13;g.strokeStyle='#141a28';g.beginPath();g.moveTo(-Math.cos(a)*r*.2,-Math.sin(a)*r*.2);g.lineTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);g.stroke();g.beginPath();g.arc(0,0,r*.13,0,7);g.fillStyle='#141a28';g.fill();
  if(o.on){g.globalCompositeOperation='screen';q=g.createRadialGradient(0,0,r*.6,0,0,r*2.4);q.addColorStop(0,'rgba(255,140,60,'+(.20+.10*Math.sin(t*1.7)).toFixed(2)+')');q.addColorStop(1,'rgba(255,140,60,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r*2.4,0,7);g.fill();}
  g.restore();
}
// ---- the element ----
const ROC_WH_PAD=[.75,.34]; // how far its light falls beside the glass: parts of its width and height
class RoomWaterHeater extends HTMLElement{
  static getStubConfig(h){const s=(h&&h.states)||{};return{entity:Object.keys(s).filter(function(i){return i.indexOf('water_heater.')===0;}).sort()[0]||''};}
  setConfig(c){
    if(!c||typeof c!=='object')throw new Error('room-water-heater: configuration is missing');
    ['dial','fan'].forEach(function(k){if(c[k]!==undefined&&!rocWhSpot(c[k]))throw new Error('room-water-heater: `'+k+'` is [x, y, radius] in % of the element');});
    this._cfg=c;this._k=null;this._sync();
  }
  set hass(h){this._hass=h;this._sync();}
  get hass(){return this._hass;}
  getCardSize(){return 3;}
  connectedCallback(){
    if(!this._cv){
      const sr=this.attachShadow({mode:'open'});
      sr.innerHTML='<style>:host{display:block;position:relative;aspect-ratio:3/5;pointer-events:none;}canvas{position:absolute;left:'+(-ROC_WH_PAD[0]*100)+'%;top:'+(-ROC_WH_PAD[1]*100)+'%;width:'+(100+ROC_WH_PAD[0]*200)+'%;height:'+(100+ROC_WH_PAD[1]*200)+'%;}</style><canvas role="img"></canvas>';
      this._cv=sr.querySelector('canvas');
    }
    const self=this;
    if(!this._ro&&typeof ResizeObserver!=='undefined'){this._ro=new ResizeObserver(function(){self._size();});this._ro.observe(this);}
    if(!this._io&&typeof IntersectionObserver!=='undefined'){this._seen=false;this._io=new IntersectionObserver(function(e){self._seen=e[e.length-1].isIntersecting;self._run();});this._io.observe(this);}else if(!this._io)this._seen=true;
    if(!this._vis){this._vis=function(){self._run();};document.addEventListener('visibilitychange',this._vis);}
    this._size();this._sync();
  }
  disconnectedCallback(){
    if(this._ro){this._ro.disconnect();this._ro=null;}if(this._io){this._io.disconnect();this._io=null;}
    if(this._vis){document.removeEventListener('visibilitychange',this._vis);this._vis=null;}
    cancelAnimationFrame(this._raf);this._raf=0;
  }
  _size(){
    const w=this.offsetWidth,h=this.offsetHeight,c=this._cv;if(!c||!w||!h)return;
    const d=Math.min(3,Math.max(1,(window.devicePixelRatio||1)*(w<160?1.25:1))),W=Math.round(w*(1+ROC_WH_PAD[0]*2)*d),H=Math.round(h*(1+ROC_WH_PAD[1]*2)*d);
    this._d=d;if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
    this._font=getComputedStyle(this).fontFamily||'sans-serif';this._paint();this._run();
  }
  _sync(){
    if(!this._cv||!this._cfg||!this._hass||!this.isConnected)return;
    const h=this._hass,o=rocWhModel(this._cfg,h.states||{},rocHcLang(h),Date.now(),h.config&&h.config.unit_system&&h.config.unit_system.temperature,!!h._rocHeat),k=JSON.stringify(o);
    if(k===this._k)return;const first=!this._k;this._k=k;this._o=o;if(first||o.na||this._still())this._T=null; // the water moves to its new state, except for the first one
    this._cv.setAttribute('aria-label',(o.na?'':o.num+' °')+(o.note?', '+o.note:''));
    this._paint();this._run();
  }
  _still(){return rocReducedMotion()||this.offsetWidth<40;} // a stamp in the strip stands still
  _paint(){
    const c=this._cv,o=this._o,w=this.offsetWidth,h=this.offsetHeight;if(!c||!o||!w||!h||!c.width)return;
    const now=performance.now(),dt=Math.min(.25,(now-(this._at||now))/1000);this._at=now;
    if(!this._T)this._T={T:o.T,f:o.f};else{const q=1-Math.exp(-dt*.9);this._T.T+=(o.T-this._T.T)*q;this._T.f+=(o.f-this._T.f)*q;}
    const m=Object.assign({},o,{T:this._T.T,f:this._T.f,font:this._font}),t=this._still()?3.1:now/1000%3600,g=c.getContext('2d'),d=this._d;if(!g)return;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(d,0,0,d,ROC_WH_PAD[0]*w*d,ROC_WH_PAD[1]*h*d);
    rocWhDraw(g,w,h,m,t);
    const a=rocWhSpot(this._cfg.dial),b=rocWhSpot(this._cfg.fan);
    if(a)rocWhDial(g,a[0]/100*w,a[1]/100*h,a[2]/100*w,m,t);if(b)rocWhFan(g,b[0]/100*w,b[1]/100*h,b[2]/100*w,m,t);
  }
  // 24 pictures a second while something goes on, 10 while the water only stands, none when nobody looks
  _run(){
    const self=this;if(this._raf)return;
    const go=function(){return self.isConnected&&self._seen&&self._o&&!self._o.na&&!document.hidden&&!self._still();};if(!go())return;
    const step=function(ts){self._raf=0;if(!go())return;const o=self._o,mv=o.on||o.draw||self._T&&Math.abs(self._T.f-o.f)>.004;if(ts-(self._lt||0)>=(mv?40:97)){self._lt=ts;self._paint();}self._raf=requestAnimationFrame(step);};
    this._raf=requestAnimationFrame(step);
  }
}
if(!customElements.get(ROC_WH_TAG))customElements.define(ROC_WH_TAG,RoomWaterHeater);
const rocIsHeater=function(el){return!!(el&&el.card&&el.card.type==='custom:'+ROC_WH_TAG);};
