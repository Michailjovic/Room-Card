// ---- The cloth of a projection screen in the light of the room (v8.21.0) -----------------------------
// The cloth was one light grey, whatever the room looked like: at night it shone. It is a white thing hanging in
// front of the wall on the photo, so it gets the light of that wall: how bright and of what hue the photo is around
// the screen, and then the same filter the photo has right now (night, day, a lamp). The film is not touched by it.
const ROC_CLOTH_PX=new Map(); // url → {w,h,d} of the photo made small, or null when it cannot be read
function rocClothPhoto(url){
  if(!ROC_CLOTH_PX.has(url)){
    if(ROC_CLOTH_PX.size>40)ROC_CLOTH_PX.delete(ROC_CLOTH_PX.keys().next().value);
    ROC_CLOTH_PX.set(url,new Promise(function(res){
      const im=new Image();im.decoding='async';
      im.onload=function(){
        try{const w=64,h=Math.max(8,Math.round(64*im.naturalHeight/im.naturalWidth)),cv=document.createElement('canvas');cv.width=w;cv.height=h;
          const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);res({w:w,h:h,d:x.getImageData(0,0,w,h).data});}catch(_){res(null);} // another site's picture may not be read
      };
      im.onerror=function(){ROC_CLOTH_PX.delete(url);res(null);};im.src=url;
    }));
  }
  return ROC_CLOTH_PX.get(url);
}
// the light on the cloth from the pixels beside and above it: a factor per channel, 0 – 1 (pure). b: its box, 0 – 1
function rocClothLight(px,b){
  const ch=[[],[],[]],x0=b.l,x1=b.l+b.w,y0=b.t,y1=b.t+b.h*.6,m=.08;
  for(let y=0;y<px.h;y++)for(let x=0;x<px.w;x++){
    const u=(x+.5)/px.w,v=(y+.5)/px.h,side=v>=y0&&v<=y1&&((u>=x0-m&&u<x0)||(u>x1&&u<=x1+m)),top=u>=x0&&u<=x1&&v>=y0-m&&v<y0;
    if(side||top)for(let c=0;c<3;c++)ch[c].push(px.d[(y*px.w+x)*4+c]);
  }
  if(!ch[0].length)return[1,1,1];
  const wall=ch.map(function(l){l.sort(function(p,q){return p-q;});return l[Math.floor(l.length*.6)];}),g=(wall[0]*.3+wall[1]*.59+wall[2]*.11);
  // white cloth sends back more than a painted wall (1.7×), and its hue is a little paler than the wall's
  return wall.map(function(c){return Math.round(Math.max(.06,Math.min(1,(c*.7+g*.3)*1.7/185))*1000)/1000;});
}
function rocClothBox(g){
  const p=function(v,d){const n=parseFloat(v);return/%\s*$/.test(String(v))&&isFinite(n)?n/100:d;};
  return{t:p(g.top,.2),l:p(g.left,.3),w:p(g.width,.4),h:p(g.height,.4)};
}
// every screen of the room, on every state update. filter: what the photo has now
function rocCloth(card,filter,c){
  c=c||card._roomCfg||card._config||{};
  (card._blindGaugeCfgs||[]).forEach(function(g){
    const fill=g._cloth&&(card._gaugeFills||{})[g.id];if(!fill)return;
    let el=fill._rocCloth;
    if(!el||el.parentNode!==fill){
      el=fill._rocCloth=document.createElement('div');el.className='roc-cloth';
      el.style.transition='filter '+(c.filter_transition||'0.5s ease');
      fill.insertBefore(el,fill.firstChild);
    }
    const paint=function(k){
      const t='rgb('+k.map(function(v){return Math.round(v*255);}).join(',')+')';if(el._k===t)return;el._k=t;
      el.style.background='linear-gradient('+t+','+t+'),'+g._cloth;el.style.backgroundBlendMode='multiply';
    };
    const bg=card._baseEl&&!c.base_camera?/^url\((['"]?)(.*)\1\)$/.exec(card._baseEl.style.backgroundImage||''):null,url=bg?bg[2]:'';
    if(el._url!==url||!el._k){
      el._url=url;if(!url)paint([1,1,1]);
      else{if(!el._k)paint([.4,.42,.46]);rocClothPhoto(url).then(function(px){if(el._url===url)paint(px?rocClothLight(px,rocClothBox(g)):[1,1,1]);});}
    }
    setSt(el,'filter',filter||'none');
    rocClothTint(fill,el,card._tints&&card._tints[g.id],c.filter_transition||'0.5s ease');
  });
}
// ---- the colour of the lamps on what hangs in the room (v8.24.2) ----
// A glow over the whole photo with `blend: color` gives the room the colour of its light. Blinds and a screen lie above the
// glows (so that a film and the view from the window keep their colours), so they are coloured here by the same rule.
// → {rgb, op} at the middle of the box g, or null (pure; vis: is this glow shown)
function rocTintAt(glows,g,S,vis){
  let best=null;const p=function(v,d){const n=parseFloat(v);return/%\s*$/.test(String(v))&&isFinite(n)?n/100:d;},b=rocClothBox(g),bx=b.l+b.w/2,by=b.t+b.h/2;
  (glows||[]).forEach(function(w){
    if(!w||w.blend!=='color'||!w.entity||(vis&&!vis(w)))return;
    const st=S[w.entity];if(!st||/^(off|unavailable|unknown)$/.test(st.state))return;
    const br=st.attributes&&st.attributes.brightness;if(br!=null&&br<(w.min_brightness||0))return;
    const W=p(w.width,p(w.size,.25)),H=p(w.height,p(w.size,.25)),d=Math.hypot((bx-p(w.left,.5))/(W/2),(by-p(w.top,.5))/(H/2))*100;
    const L=GLOW_STOPS[w.falloff]||GLOW_STOPS.soft;let k=0;
    for(let i=0;i<L.length-1;i++)if(d>=L[i][0]&&d<=L[i+1][0]){k=L[i][1]+(L[i+1][1]-L[i][1])*(d-L[i][0])/(L[i+1][0]-L[i][0]);break;}
    const op=Math.max(0,Math.min(1,(w.intensity==null?.7:Number(w.intensity))*(br==null?1:br/255)))*k;
    if(op>.01&&(!best||op>best.op))best={rgb:glowRgb(w,st),op:op};
  });
  return best;
}
// a colour as `mix-blend-mode: color` would make it: the hue of the light, the lightness it had (pure)
function rocTintCol(css,t){
  const c=t&&parseCssColor(String(css));if(!c)return css;
  const lum=function(q){return q[0]*.3+q[1]*.59+q[2]*.11;},l0=lum(c),dl=l0-lum(t.rgb);let q=t.rgb.map(function(v){return v+dl;});
  const l=lum(q),mn=Math.min.apply(null,q),mx=Math.max.apply(null,q);
  if(mn<0)q=q.map(function(v){return l+(v-l)*l/(l-mn);});if(mx>255)q=q.map(function(v){return l+(v-l)*(255-l)/(mx-l);});
  const a=/rgba\([^)]*,\s*([\d.]+)\s*\)/.exec(String(css));
  return'rgba('+c.map(function(v,i){return Math.round(v+(q[i]-v)*t.op);}).join(',')+','+(a?a[1]:1)+')';
}
// the slats of a blind in the light of the room: `css` is its fill, in which g._slat is the slats' own colour
function rocSlat(g,css,t){return t&&g._slat&&typeof css==='string'?css.split(g._slat).join(rocTintCol(g._slat,t)):css;}
function rocClothTint(fill,cloth,t,tr){
  let e=fill._rocClothT;if(!t&&!e)return;
  if(!e||e.parentNode!==fill){e=fill._rocClothT=document.createElement('div');e.className='roc-cloth-t';e.style.transition='opacity '+tr+',background-color '+tr;fill.insertBefore(e,cloth.nextSibling);}
  if(t)setSt(e,'backgroundColor','rgb('+t.rgb.map(Math.round).join(',')+')');setSt(e,'opacity',t?t.op.toFixed(3):'0');
}
const ROC_CLOTH_CSS='.roc-cloth-t{position:absolute;inset:0;pointer-events:none;mix-blend-mode:color;opacity:0;}'+'.roc-cloth{position:absolute;inset:0;pointer-events:none;}';
