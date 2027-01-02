// ---- Weather window (v8.1.0) --------------------------------------------------------------
// The sky seen through a room's window: `custom:room-weather-window`, a small card of its own that
// goes into `elements:` like any embedded card (its position, `visible`, `nav_mini` and the pool all
// apply), or straight onto a dashboard.
//
// It costs nothing while it runs. Every texture (cloud strips, rain, snow, stars, bolts) is painted
// on a canvas ONCE, when the weather or the light changes, and from then on only transform and
// opacity are animated — the browser's compositor does that without the main thread. A weather card
// that redraws a canvas on every frame keeps a phone's main thread busy for as long as it is shown.
// Do not add a requestAnimationFrame loop, a CSS filter or a blend mode here.
//
// Painting is cut into one task per texture and the textures are shared by all windows on the page
// (the room, its thumbnail and its overview tile show the same sky), newest ROC_WX_TEX kept.
const ROC_WX_TAG='room-weather-window';
const ROC_WX_TEX=48;
const rocWx=(function(){
  const lerp=function(a,b,t){return a+(b-a)*t;},clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
  const sm=function(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  const hex=function(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16);});};
  const mix=function(a,b,t){return a.map(function(v,i){return lerp(v,b[i],t);});};
  const css=function(c,a){return'rgba('+c.map(Math.round).join(',')+','+(a==null?1:a)+')';};
  // sun elevation → sky top, sky bottom, lit side of a cloud, its shaded side
  const SKY=[[-18,'#04070f','#0a1220','#2b3342','#0d1119'],[-8,'#0a1532','#1c2b4d','#3b4560','#151b2a'],[-4,'#1d3160','#6d5566','#80708a','#2c3148'],
    [0,'#33508c','#e08d55','#ffbf8c','#6b5670'],[5,'#4a7cba','#f3cb98','#ffe6c8','#8f8598'],[12,'#4186cf','#b4d6ee','#ffffff','#93a7bf'],[40,'#2d78cd','#9ccbf1','#ffffff','#9db2ca']]
    .map(function(k){return[k[0]].concat(k.slice(1).map(hex));});
  function sky(e){
    if(e<=SKY[0][0])return SKY[0].slice(1);
    for(let i=1;i<SKY.length;i++)if(e<=SKY[i][0]){const t=(e-SKY[i-1][0])/(SKY[i][0]-SKY[i-1][0]);return[1,2,3,4].map(function(j){return mix(SKY[i-1][j],SKY[i][j],t);});}
    return SKY[SKY.length-1].slice(1);
  }
  const day=function(e){return sm(-7,10,e);};
  // Home Assistant's weather conditions → what is drawn. c: cloud cover when the entity reports none,
  // rain / snow / hail / fog: 0–1, bolt: lightning, wind: times the reported wind, dark: heavy cloud
  const WX={'sunny':{c:.05},'clear-night':{c:.05},'partlycloudy':{c:.45},'cloudy':{c:.92},'fog':{c:.8,fog:1},'rainy':{c:.95,rain:.55},
    'pouring':{c:1,rain:1.5,mist:1,dark:.6},'snowy':{c:.92,snow:.7},'snowy-rainy':{c:.95,snow:.35,rain:.35},'hail':{c:1,rain:.3,hail:1,dark:.6},
    'lightning':{c:.9,bolt:1,dark:1},'lightning-rainy':{c:1,rain:.7,bolt:1,dark:1,wind:2.2,gust:1},'windy':{c:.3,wind:1.8},'windy-variant':{c:.6,wind:1.8},'exceptional':{c:.5}};
  function rng(s){return function(){s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};} // mulberry32
  function canvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;}

  // tileable fractal noise → a strip of cloud lit from above
  function clouds(w,h,seed,cover,lit,shade,sc){
    return canvas(w,h,function(x){
      const im=x.createImageData(w,h),d=im.data,F=new Float32Array(w*h),r=rng(seed);
      let px=sc,py=Math.max(2,Math.round(sc*h/w*1.7)),amp=.5;
      for(let o=0;o<5;o++){
        const a=new Float32Array(px*py);for(let i=0;i<a.length;i++)a[i]=r();
        for(let j=0;j<h;j++){
          const v=j/h*py,j0=v|0,fv=v-j0,sv=fv*fv*(3-2*fv),r0=(j0%py)*px,r1=((j0+1)%py)*px;
          for(let i=0;i<w;i++){
            const u=i/w*px,i0=u|0,fu=u-i0,su=fu*fu*(3-2*fu),i1=(i0+1)%px,p=a[r0+i0],q=a[r0+i1],s=a[r1+i0],t=a[r1+i1];
            F[j*w+i]+=amp*((p+(q-p)*su)*(1-sv)+(s+(t-s)*su)*sv);
          }
        }
        amp*=.5;px*=2;py*=2;
      }
      const th=lerp(.72,.22,cover),so=lerp(.12,.3,cover),up0=Math.round(h/16),dx=Math.round(w/60);
      for(let j=0;j<h;j++){
        const edge=cover>.8?1:sm(0,.18,j/h)*(1-sm(.72,1,j/h));
        for(let i=0;i<w;i++){
          const n=F[j*w+i],a=sm(th,th+so,n)*edge,up=F[Math.max(0,j-up0)*w+((i+dx)%w)];
          const l=clamp(.62+(n-up)*3.2-(n-th)*.55,0,1),k=(j*w+i)*4;
          for(let q=0;q<3;q++)d[k+q]=lerp(shade[q],lit[q],l);
          d[k+3]=a*255;
        }
      }
      x.putImageData(im,0,0);
    });
  }
  // a forked bolt from the top edge down; the glow is part of the picture
  function bolt(w,h,seed){
    return canvas(w,h,function(x){
      const r=rng(seed),segs=[];
      const walk=function(px,py,end,wd,dir){
        let n=0;
        while(py<end&&n++<40){
          const ny=py+h*(.03+r()*.05),nx=clamp(px+(r()-.5+dir)*w*.17,w*.06,w*.94);
          segs.push([px,py,nx,ny,wd]);
          if(wd>h/100&&r()<.34)walk(nx,ny,Math.min(h*.9,ny+h*(.1+r()*.24)),wd*.45,(r()<.5?-1:1)*.45); // only the main channel forks
          px=nx;py=ny;
        }
      };
      walk(w*(.35+r()*.3),0,h*.97,h/90,(r()-.5)*.3);
      x.lineCap='round';x.lineJoin='round';
      [[7,'rgba(140,160,255,.16)'],[3.2,'rgba(190,205,255,.4)'],[1,'#fff']].forEach(function(p){
        x.strokeStyle=p[1];
        segs.forEach(function(s){x.lineWidth=Math.max(.7,s[4]*p[0]);x.beginPath();x.moveTo(s[0],s[1]);x.lineTo(s[2],s[3]);x.stroke();});
      });
    });
  }
  // drops, flakes or pellets on a tile that repeats in both directions
  function drops(tw,th,sc,n,seed,each){
    return canvas(Math.round(tw*sc),Math.round(th*sc),function(x){
      x.scale(sc,sc);x.lineCap='round';const r=rng(seed);
      for(let i=0;i<n;i++){
        // spread evenly with some chance in it: a few drops placed by chance alone clump into rows
        const a=((i*.618+r()*.25)%1)*tw,b=(i+r()*.9)/n*th,draw=each(x,r);
        [-tw,0,tw].forEach(function(ox){[-th,0,th].forEach(function(oy){draw(a+ox,b+oy);});});
      }
    });
  }

  // ---- shared textures: key → 'url(…)', painted one per task ------------------------------------
  const tex=new Map(),jobs=new Map(),waiting=new Set();let running=false;
  function put(k,fn){let u='none';try{u='url('+fn().toDataURL('image/png')+')';}catch(_){}tex.set(k,u);}
  function pump(){
    const j=jobs.entries().next();
    if(j.done){running=false;const w=Array.from(waiting);waiting.clear();w.forEach(function(f){f();});while(!jobs.size&&tex.size>ROC_WX_TEX)tex.delete(tex.keys().next().value);return;}
    jobs.delete(j.value[0]);if(!tex.has(j.value[0]))put(j.value[0],j.value[1]);
    setTimeout(pump,0);
  }

  // The weather in one plain object: what Home Assistant says, made ready for drawing
  function read(states,id){
    const st=(states&&states[id])||null,a=(st&&st.attributes)||{},sun=states&&states['sun.sun'];
    const state=st&&WX[st.state]?st.state:'partlycloudy';
    let elev=sun&&sun.attributes?parseFloat(sun.attributes.elevation):NaN;
    if(isNaN(elev))elev=sun?(sun.state==='above_horizon'?25:-20):(state==='clear-night'?-20:25);
    const cc=parseFloat(a.cloud_coverage),K={'m/s':3.6,'mph':1.609,'kn':1.852,'ft/s':1.097}[a.wind_speed_unit]||1,ws=parseFloat(a.wind_speed);
    return{state:state,elev:elev,cover:isNaN(cc)?null:clamp(cc/100,0,1),wind:isNaN(ws)?8:clamp(ws*K,0,120)};
  }
  function coverOf(o){const w=WX[o.state]||WX.partlycloudy,c=o.cover!=null?o.cover:w.c;return w.c>.8?Math.max(c,.8):c;}
  // how much daylight the weather lets in, 0–1
  function light(o){const w=WX[o.state]||WX.partlycloudy;return day(o.elev)*(1-.45*sm(.5,1,coverOf(o)))*(1-.2*(w.dark||0));}

  // ---- one window -----------------------------------------------------------------------------------
  class Win{
    constructor(host){this.h=host;this.key='';this.cur=null;this.off=false;}
    // An endless animation on an element that is hidden or out of the document is still served by the
    // main thread on every frame: a window nobody sees has to stop its own.
    rest(off){
      if(off===this.off)return;this.off=off;
      if(this.cur)this.cur._an.forEach(function(a){try{if(off)a.pause();else a.play();}catch(_){}});
    }
    // o: read()'s object; still: no motion (reduced motion, a thumbnail too small to see it)
    set(o,still){
      const W=this.h.clientWidth,H=this.h.clientHeight;if(!W||!H)return;
      // the sun moves all day: a new sky for every degree near the horizon, every four when it is high
      const e=o.elev>12?Math.round(o.elev/4)*4:(o.elev<-9?-18:Math.round(o.elev));
      const v={state:o.state,elev:e,cover:Math.round(coverOf(o)*10)/10,wind:Math.round(o.wind/8)*8};
      const key=[v.state,v.elev,v.cover,v.wind,W,H,still?1:0].join();
      if(key===this.key)return;
      this.key=key;
      const self=this,paint=function(){
        if(self.key!==key)return; // superseded while its textures were painted
        const need=[],T=function(k,fn){const u=tex.get(k);if(u===undefined)need.push([k,fn]);else{tex.delete(k);tex.set(k,u);}return u;};
        self._build(v,W,H,still,T,false);
        if(need.length&&!self._try){
          self._try=true;need.forEach(function(n){jobs.set(n[0],n[1]);});waiting.add(paint);
          // the first sky is there at once, the clouds come over it a moment later (a room that is
          // sliding in keeps its frames); later changes wait behind the old picture
          if(!self.cur)self.h.style.background=self._bg;
          if(!running){running=true;setTimeout(pump,self.cur?0:60);}
          return;
        }
        self._try=false;self._show(self._build(v,W,H,still,T,true));
      };
      this._try=false;paint();
    }
    _show(L){
      const old=this.cur,first=!old;this.cur=L;
      this.h.appendChild(L);
      if(L.animate)L.animate([{opacity:0},{opacity:1}],{duration:first?500:1200,easing:'ease'});
      if(old)setTimeout(function(){old._an.forEach(function(a){try{a.cancel();}catch(_){}});old.remove();},1250);
      if(this.off){this.off=false;this.rest(true);}
    }
    // go: false = only ask for the textures, true = the real layers with their motion
    _build(v,W,H,still,T,go){
      const w=WX[v.state],e=v.elev,D=day(e),cover=v.cover,gray=sm(.55,1,cover),dark=w.dark||0,wind=clamp((v.wind||8)*(w.wind||1),2,80);
      const sc=Math.min(2,window.devicePixelRatio||1);
      const L=document.createElement('div');L.style.cssText='position:absolute;inset:0;overflow:hidden;';L._an=[];
      const add=function(s,p){const d=document.createElement('div');d.style.cssText='position:absolute;pointer-events:none;'+s;(p||L).appendChild(d);return d;};
      const run=function(el,kf,ms,opt){if(go&&!still&&el.animate)L._an.push(el.animate(kf,Object.assign({duration:ms,iterations:Infinity,easing:'linear'},opt)));};
      const wc=still?'':'will-change:transform;';
      // ---- light: the sky's colours, greyed by the clouds; a storm turns them blue and dark
      let P=sky(e),top=P[0],bot=P[1],lit=P[2],shade=P[3];
      top=mix(top,mix(hex('#10141b'),hex('#8793a0'),D),gray*.9);bot=mix(bot,mix(hex('#1b212a'),hex('#b9c3cb'),D),gray*.85);
      lit=mix(lit,mix(hex('#333b47'),hex('#c6ced5'),D),gray*.85);shade=mix(shade,mix(hex('#12161d'),hex('#717d89'),D),gray*.8);
      if(dark){
        const st=!!w.bolt,k=.75*dark;
        top=mix(top,mix(hex('#0a0d16'),hex(st?'#39435a':'#5b6672'),D),k);bot=mix(bot,mix(hex('#141a28'),hex(st?'#7c879b':'#8a949e'),D),k);
        lit=mix(lit,mix(hex('#262d3d'),hex(st?'#8d98ad':'#9aa4ae'),D),k);shade=mix(shade,mix(hex('#0b0e16'),hex(st?'#343d52':'#59636e'),D),k);
      }
      const q=function(c){return c.map(function(x){return Math.round(x/4)*4;});};lit=q(lit);shade=q(shade);
      this._bg='linear-gradient('+css(top)+','+css(bot)+')';
      add('inset:0;background:'+this._bg);
      // ---- stars, moon, sun
      if(D<.35){
        const a=(1-D/.35)*(1-gray*.95);
        if(a>.03)for(let k=0;k<2;k++){
          const u=T('stars'+k,function(){return canvas(256,256,function(x){const r=rng(11+k*31);for(let i=0;i<34;i++){x.fillStyle='rgba(255,255,255,'+(.3+r()*.7)+')';x.beginPath();x.arc(r()*256,r()*200,.5+r()*1.1,0,7);x.fill();}});});
          run(add('inset:0;opacity:'+a.toFixed(2)+';background:'+u+';background-size:'+Math.max(120,W)+'px'),[{opacity:a},{opacity:a*.45},{opacity:a}],k?5200:3700,{easing:'ease-in-out'});
        }
        if(cover<.8){const m=Math.min(W,H)*.15;add('left:66%;top:16%;width:'+m+'px;height:'+m+'px;border-radius:50%;background:radial-gradient(circle at 38% 36%,#fdfbf0,#d9dbe0 70%);box-shadow:0 0 '+m*.9+'px '+m*.25+'px rgba(200,215,255,.28);opacity:'+(1-D/.35).toFixed(2));}
      }
      if(e>-6){
        const y=clamp(88-e*2.1,14,96),R=Math.max(W,H)*1.5,low=1-sm(3,16,e);
        add('left:62%;top:'+y+'%;width:'+R+'px;height:'+R+'px;margin:-'+R/2+'px 0 0 -'+R/2+'px;border-radius:50%;opacity:'+((1-gray*.88)*(1-dark*.9)*sm(-6,1,e)).toFixed(2)
          +';background:radial-gradient(circle,'+css(mix([255,252,240],[255,190,120],low))+' 0,'+css(mix([255,248,225],[255,170,95],low),.85)+' 3.2%,'+css(mix([255,240,200],[255,150,80],low),.34)+' 9%,transparent 55%)');
      }
      // ---- clouds: a strip two tiles wide slides by exactly one tile
      const strip=function(seed,cv,scN,tp,hp,speed,op){
        const tw=Math.max(W*1.6,H*2.2),c=Math.round(cv*20)/20;
        const u=T(['c',seed,c,lit,shade].join('|'),function(){return clouds(384,160,seed,c,lit,shade,scN);});
        const d=add('left:0;top:'+tp+'%;height:'+hp+'%;width:'+tw*2+'px;opacity:'+op+';'+wc+'background:'+u+' 0 0/'+tw+'px 100% repeat-x');
        run(d,[{transform:'translate3d(-'+tw+'px,0,0)'},{transform:'translate3d(0,0,0)'}],tw/(speed*(.35+wind/22))*1000);
      };
      if(cover>.8)strip(5,1,4,-8,120,1.6,1);
      // ---- lightning: behind the nearer clouds. Every strike has its own place on one shared
      // timeline, so two never meet: at most two flashes in a second, seconds of dark between them
      if(w.bolt){
        const TL=17000,strike=function(at,peak,again){return[{opacity:0,offset:0},{opacity:0,offset:at},{opacity:peak,offset:at+.003},{opacity:peak*.12,offset:at+.011},{opacity:peak*again,offset:at+.019},{opacity:0,offset:at+.045},{opacity:0,offset:1}];};
        [[.05,46,'b1',101],[.31,16,'b2',211],[.53,null],[.74,63,'b3',307]].forEach(function(s,i){
          const x=s[1]==null?30:s[1]+14,peak=s[1]==null?.6:.85;
          const g=add('inset:0;opacity:0;background:radial-gradient(ellipse at '+x+'% 12%,rgba(235,240,255,.95),rgba(170,185,245,.5) 38%,rgba(120,135,210,.12) 80%)');
          run(g,strike(s[0],peak,.7),TL);
          if(s[1]!=null){
            const bh=H*.95,bw=bh*.42,u=T(s[2],function(){return bolt(200,476,s[3]);});
            const b=add('top:0;left:calc('+x+'% - '+bw/2+'px);width:'+bw+'px;height:'+bh+'px;opacity:'+(still&&i===0?.8:0)+';background:'+u+' 0 0/100% 100% no-repeat');
            run(b,strike(s[0],1,.85),TL);
          }
        });
      }
      if(cover>.02){
        const st=!!w.bolt; // a storm's front clouds leave gaps for the bolts
        strip(23,st?.62:Math.min(.97,cover*.9+.04),5,-6,st?70:(cover>.8?116:(cover>.6?100:72)),3,.9);
        strip(77,st?.5:Math.min(.9,cover*.8),8,st?-4:8,cover>.6?(st?56:92):60,5.5,.75);
      }
      if(w.fog)for(let k=0;k<2;k++){
        const f=add('left:-60%;width:220%;top:'+(k?30:0)+'%;height:'+(k?75:100)+'%;'+wc+'background:radial-gradient(ellipse at 35% 60%,'+css(mix([70,78,90],[225,230,234],D),.8)+',transparent 65%),radial-gradient(ellipse at 75% 45%,'+css(mix([60,68,80],[214,220,226],D),.75)+',transparent 60%)');
        run(f,[{transform:'translate3d(-12%,0,0)'},{transform:'translate3d(12%,0,0)'},{transform:'translate3d(-12%,0,0)'}],k?47000:33000,{easing:'ease-in-out'});
      }
      // ---- what falls: a tile that moves by its own height
      const fall=function(u,tw,th,ms,dx,p){
        const d=add('left:-30%;width:160%;top:-'+th+'px;height:'+(H+th*2)+'px;'+wc+'background:'+u+' 0 0/'+tw+'px '+th+'px',p);
        run(d,[{transform:'translate3d(0,0,0)'},{transform:'translate3d('+dx+'px,'+th+'px,0)'}],ms);return d;
      };
      if(w.rain){
        const col=q(mix([120,135,155],[225,235,245],D)),hard=Math.max(0,w.rain-1);
        for(let k=0;k<3;k++){
          // the drops fall along the slant of their own streaks: a tile leans by whole tiles only
          const th=96+k*36,want=wind/60*.5,tw=want>.12?Math.round(want*th*10)/10/Math.max(1,Math.round(want*th/(72+k*30))):72+k*30,lean=want>.12?Math.max(1,Math.round(want*th/(72+k*30))):0;
          const sl=lean*tw/th,n=Math.round((9+k*3)*(.5+w.rain)*tw/(72+k*30));
          const u=T(['r',k,Math.round(tw),n,w.rain,sc,col].join('|'),function(){return drops(tw,th,sc,Math.max(2,n),31+k*7,function(x,r){
            const l=(7+k*5)*(.7+r()*.6)*(1+hard*.9),al=(.16+k*.1)*(.6+r()*.5)*(1+hard*.5),lw=.55+k*.25+hard*.3;
            return function(a,b){x.strokeStyle=css(col,al);x.lineWidth=lw;x.beginPath();x.moveTo(a,b);x.lineTo(a+sl*l,b+l);x.stroke();};
          });});
          const g=w.gust?add('inset:0'):null; // a storm's rain comes in gusts
          fall(u,tw,th,(620-k*130)/(.7+w.rain*.4),lean*tw,g);
          if(g)run(g,[{opacity:.45},{opacity:1},{opacity:.6},{opacity:1},{opacity:.45}],5300+k*1700,{easing:'ease-in-out'});
        }
      }
      if(w.mist){ // a downpour hides the ground in spray
        const f=add('left:-40%;width:180%;top:52%;height:60%;'+wc+'background:radial-gradient(ellipse at 30% 80%,'+css(mix([70,80,95],[215,222,228],D),.75)+',transparent 62%),radial-gradient(ellipse at 74% 90%,'+css(mix([64,74,88],[208,216,223],D),.8)+',transparent 60%)');
        run(f,[{transform:'translate3d(-8%,0,0)'},{transform:'translate3d(8%,0,0)'},{transform:'translate3d(-8%,0,0)'}],9000,{easing:'ease-in-out'});
      }
      const pellet=function(kind,amount,size,ms,sway){
        const col=mix([150,160,180],[255,255,255],D);
        for(let k=0;k<3;k++){
          const th=110+k*40,tw=90+k*30,n=Math.round((9+k*2)*(.5+amount));
          const u=T([kind,k,n,sc,q(col)].join('|'),function(){return drops(tw,th,sc,n,51+k*5,function(x,r){const z=(.6+k*.45)*size*(.7+r()*.6),f=css(col,.45+k*.2);return function(a,b){x.fillStyle=f;x.beginPath();x.arc(a,b,z,0,7);x.fill();};});});
          const s=sway?add('inset:0'):null;fall(u,tw,th,ms-k*ms*.23,0,s);
          if(s)run(s,[{transform:'translate3d(-3px,0,0)'},{transform:'translate3d(4px,0,0)'},{transform:'translate3d(-3px,0,0)'}],5200+k*900,{easing:'ease-in-out'});
        }
      };
      if(w.snow)pellet('s',w.snow,1,9500,true);
      if(w.hail)pellet('h',.8,.95,760,false);
      return L;
    }
  }
  return{Win:Win,read:read,light:light,conditions:Object.keys(WX),_tex:tex};
})();

// ---- daylight in the room (v8.1.0) ------------------------------------------------------------------
// A `filter_conditions` entry with `daylight: weather.x` blends its `night` and `day` filters by the
// light outside: the sun's height, less what the clouds take, less what a closed `cover` keeps out.
function rocDaylight(fc,states){
  const l=rocWx.light(rocWx.read(states,fc.daylight));
  if(!fc.cover)return l;
  const c=states&&states[fc.cover];if(!c)return l;
  let p=parseFloat(c.attributes&&c.attributes.current_position);
  if(isNaN(p))p=c.state==='closed'?0:100;
  return l*(.06+.94*Math.max(0,Math.min(100,p))/100);
}
// the filter an entry of filter_conditions stands for right now
function rocFcFilter(fc,states){
  if(!fc)return'none';
  if(!fc.daylight)return fc.filter;
  const day=fc.day!==undefined?fc.day:(fc.filter!==undefined?fc.filter:'none');
  return lerpFilterGradient([{value:0,filter:fc.night||'brightness(0.5)'},{value:100,filter:day}],Math.round(rocDaylight(fc,states)*50)*2,true);
}

// ---- the card ---------------------------------------------------------------------------------------
class RoomWeatherWindow extends HTMLElement{
  static getStubConfig(hass){
    const id=Object.keys((hass&&hass.states)||{}).filter(function(e){return e.indexOf('weather.')===0;}).sort()[0];
    return{entity:id||''};
  }
  static getConfigForm(){
    const cs=function(){try{return/^cs/.test(document.documentElement.lang||document.querySelector('home-assistant').hass.language);}catch(_){return false;}};
    return{schema:[{name:'entity',selector:{entity:{domain:'weather'}}},{name:'light_only',selector:{boolean:{}}}],
      computeLabel:function(s){return s.name==='light_only'?(cs()?'Jen světlo, bez oblohy':'Only the light, no sky'):undefined;},
      computeHelper:function(s){return s.name==='light_only'?(cs()?'Pro okno do světlíku nebo s matným sklem':'For a window into a light shaft or with frosted glass'):undefined;}};
  }
  setConfig(c){
    if(!c||typeof c!=='object')throw new Error('room-weather-window: configuration is missing');
    if(c.entity!==undefined&&c.entity!==''&&(typeof c.entity!=='string'||c.entity.indexOf('weather.')!==0))throw new Error('room-weather-window: `entity` must be a weather entity (weather.…)');
    if(c.light_only!==undefined&&typeof c.light_only!=='boolean')throw new Error('room-weather-window: `light_only` is true or false');
    this._cfg=c;this._sync(true);
  }
  set hass(h){this._hass=h;this._sync();} // called on every state change in the house: see the early way out in _sync
  get hass(){return this._hass;}
  getCardSize(){return 3;}
  getGridOptions(){return{columns:6,min_columns:2};}
  connectedCallback(){
    if(!this._win){
      const sr=this.attachShadow({mode:'open'});
      sr.innerHTML='<style>:host{display:block;position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:var(--roc-window-radius,var(--ha-card-border-radius,12px));}.w{position:absolute;inset:0;overflow:hidden;contain:strict;}</style><div class="w" aria-hidden="true"></div>';
      this._win=new rocWx.Win(sr.querySelector('.w'));
    }
    if(!this._ro&&typeof ResizeObserver!=='undefined'){
      const self=this;let t=0;
      this._ro=new ResizeObserver(function(){self._win.rest(!self.offsetWidth);if(!self._win.key){self._sync(true);return;}clearTimeout(t);t=setTimeout(function(){self._sync(true);},250);});
      this._ro.observe(this);
    }
    this._win.rest(!this.offsetWidth);
    this._sync(true);
  }
  disconnectedCallback(){if(this._win)this._win.rest(true);if(this._ro){this._ro.disconnect();this._ro=null;}}
  _sync(force){
    if(!this._win||!this._cfg||!this._hass||!this.isConnected)return;
    const s=this._hass.states||{},id=this._cfg.entity||RoomWeatherWindow.getStubConfig(this._hass).entity;
    if(this._cfg.light_only===true)return this._shaft(rocWx.light(rocWx.read(s,id)));
    if(this._sh){this._sh.remove();this._sh=null;this._win.rest(!this.offsetWidth);this._seen='';}
    const o=rocWx.read(s,id),k=o.state+','+Math.round(o.elev*2)+','+o.cover+','+Math.round(o.wind);
    if(!force&&k===this._seen)return; // nothing the sky shows has changed: no layout read
    this._seen=k;
    // a window a few pixels wide (a room thumbnail) shows the sky, but motion there only costs layers
    const r=this.getBoundingClientRect();
    this._win.set(o,rocReducedMotion()||(r.width>0&&r.width<40));
  }
  // `light_only` (8.34.0): a window into a light shaft or through frosted glass. No sky in it, only as much light as there is outside
  _shaft(l){
    l=Math.round(l*50)/50;
    if(!this._sh){const d=this._sh=document.createElement('div');d.className='w';d.setAttribute('aria-hidden','true');d.style.transition='opacity 2s ease';this._win.rest(true);this.shadowRoot.appendChild(d);this._seen='';}
    if(this._seen==='l'+l)return;this._seen='l'+l;
    const c=function(n,d){return'rgb('+n.map(function(v,i){return Math.round(v+(d[i]-v)*l);}).join(',')+')';};
    this._sh.style.background='linear-gradient(90deg,rgba(6,10,20,.28),transparent 30%,transparent 74%,rgba(6,10,20,.2)),linear-gradient(180deg,'+c([20,27,46],[224,234,244])+','+c([13,19,34],[184,199,216])+' 46%,'+c([8,12,23],[122,139,162])+')';
  }
}
if(!customElements.get(ROC_WX_TAG))customElements.define(ROC_WX_TAG,RoomWeatherWindow);
window.customCards.push({type:ROC_WX_TAG,name:'Room Weather Window',description:'The sky outside a window: sun, clouds, fog, rain, snow and lightning from a weather entity',preview:true,documentationURL:'https://github.com/Michailjovic/Room-Card'});
const rocIsWx=function(el){return!!(el&&el.card&&el.card.type==='custom:'+ROC_WX_TAG);};
