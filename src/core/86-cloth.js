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
  });
}
const ROC_CLOTH_CSS='.roc-cloth{position:absolute;inset:0;pointer-events:none;}';
