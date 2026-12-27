// ---- A film on the projection screen (v8.18.0) -------------------------------------------------
// `film:` on a blind (blind_type: screen). While its condition holds and the screen is down, the card shows a film on it:
// short shots drawn here (no file, nothing of anybody's), or the picture in `image`. With `player` (8.19.0) it is the picture
// of what that media player plays, as long as it has one. One shot is in the page at a time; within it only
// transforms move, and a timer changes the shots only while the screen is on show.
function rocFmRnd(s){let a=s*7919+17;return function(){a=(a*16807)%2147483647;return a/2147483647;};}
// a ridge from left to right, wider than the picture so that it can move (pure)
function rocFmHills(seed,y,amp,step){
  const r=rocFmRnd(seed);let d='M-60 210L-60 '+y;for(let x=-60;x<=540;x+=step)d+='Q'+(x+step/2)+' '+Math.round(y-amp*(.3+r()))+' '+(x+step)+' '+Math.round(y+amp*.25*(r()-.5));
  return d+'L540 210Z';
}
function rocFmPines(seed,y,h,n){
  const r=rocFmRnd(seed);let d='M-60 210L-60 '+y;
  for(let i=0;i<n;i++){const w=600/n,x=-60+i*w,t=h*(.55+r()*.5);d+='L'+(x+w*.12).toFixed(0)+' '+(y-4)+'L'+(x+w*.34).toFixed(0)+' '+(y-t*.45).toFixed(0)+'L'+(x+w*.27).toFixed(0)+' '+(y-t*.42).toFixed(0)+'L'+(x+w*.5).toFixed(0)+' '+(y-t).toFixed(0)+'L'+(x+w*.73).toFixed(0)+' '+(y-t*.42).toFixed(0)+'L'+(x+w*.66).toFixed(0)+' '+(y-t*.45).toFixed(0)+'L'+(x+w*.88).toFixed(0)+' '+(y-4);}
  return d+'L540 '+y+'L540 210Z';
}
function rocFmTown(seed,y,h,w,lit){
  const r=rocFmRnd(seed);let d='',win='';
  for(let x=-60;x<540;){const b=w*(.6+r()*.9),t=h*(.35+r()*.65);d+='M'+x.toFixed(0)+' 210V'+(y-t).toFixed(0)+'h'+b.toFixed(0)+'V210Z';
    if(lit)for(let i=x+4;i<x+b-5;i+=7)for(let j=y-t+6;j<y-4;j+=9)if(r()<.32)win+='M'+i.toFixed(0)+' '+j.toFixed(0)+'h3v4h-3z';x+=b+1+r()*4;}
  return[d,win];
}
function rocFmStars(seed,n){const r=rocFmRnd(seed);let s='';for(let i=0;i<n;i++)s+='<circle cx="'+(r()*600-60).toFixed(0)+'" cy="'+(r()*200).toFixed(0)+'" r="'+(.4+r()*.9).toFixed(1)+'" opacity="'+(.35+r()*.65).toFixed(2)+'"/>';return'<g fill="#fff">'+s+'</g>';}
// somebody walking, y = the ground, h = the height
function rocFmMan(x,y,h,c){const k=h/40;return'<g transform="translate('+x+' '+y+') scale('+k+')" fill="'+c+'"><circle cx="0" cy="-36" r="4.2"/><path d="M-5-30q5-3 10 0l2 15-3 1-1 13-3-1-1-11-2 0-2 12-3 0 1-14-1-2z"/></g>';}
const rocFmG=function(id,a,b,c){return'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset=".62" stop-color="'+b+'"/><stop offset="1" stop-color="'+(c||b)+'"/></linearGradient>';};
const rocFmR=function(id,c,o){return'<radialGradient id="'+id+'"><stop offset="0" stop-color="'+c+'" stop-opacity="'+(o||1)+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';};
const ROC_FM_BG=function(g){return'<rect x="-60" y="-20" width="600" height="250" fill="url(#'+g+')"/>';};
// a shot: g = the light it throws into the room, s = seconds, l = its layers from the back, each [drawing, from, to] with x y scale
const ROC_FM=[
  {g:'255,150,80',s:8,l:function(){return[
    ['<defs>'+rocFmG('a','#3b2350','#d8663c','#ffc46b')+rocFmR('b','#fff0c0')+'</defs>'+ROC_FM_BG('a')+'<circle cx="300" cy="118" r="70" fill="url(#b)"/><circle cx="300" cy="118" r="19" fill="#fff3cf"/>',[0,0,1],[0,4,1]],
    ['<path d="'+rocFmHills(3,128,34,110)+'" fill="#a5472f"/>',[0,0,1],[-12,0,1]],
    ['<path d="'+rocFmHills(8,158,30,150)+'" fill="#5f2625"/>'+rocFmMan(150,147,17,'#2a0f14')+rocFmMan(166,146,15,'#2a0f14')+rocFmMan(181,147,17,'#2a0f14'),[0,0,1],[30,0,1]],
    ['<path d="'+rocFmHills(5,192,26,190)+'" fill="#250f16"/>',[10,0,1],[-30,0,1]]];}},
  {g:'90,120,255',s:7,l:function(){const a=rocFmTown(4,150,92,34,true),b=rocFmTown(9,176,70,54,true);return[
    ['<defs>'+rocFmG('a','#070a1e','#26245c','#7a3f86')+rocFmR('b','#ff6fae',.55)+'</defs>'+ROC_FM_BG('a')+'<ellipse cx="330" cy="165" rx="190" ry="80" fill="url(#b)"/>',[0,0,1],[0,0,1.04]],
    ['<path d="'+a[0]+'" fill="#11143a"/><path d="'+a[1]+'" fill="#ffcf83"/>',[8,0,1],[-10,0,1.02]],
    ['<path d="'+b[0]+'" fill="#070817"/><path d="'+b[1]+'" fill="#8fd3ff"/><path d="M-60 188H540V210H-60Z" fill="#05060f"/>',[22,0,1],[-30,0,1.05]],
    ['<defs>'+rocFmR('c','#fff6d8')+rocFmR('d','#ff4040')+'</defs><g><circle cx="40" cy="190" r="13" fill="url(#c)"/><circle cx="52" cy="190" r="13" fill="url(#c)"/><circle cx="330" cy="194" r="9" fill="url(#d)"/><circle cx="342" cy="194" r="9" fill="url(#d)"/></g>',[-40,0,1],[190,0,1]]];}},
  {g:'120,200,255',s:9,l:function(){return[
    ['<rect x="-60" y="-20" width="600" height="250" fill="#02040b"/>'+rocFmStars(7,120),[0,0,1],[-8,0,1]],
    ['<defs><radialGradient id="p" cx=".32" cy=".3" r=".8"><stop offset="0" stop-color="#8fd6ff"/><stop offset=".45" stop-color="#2a6fae"/><stop offset=".8" stop-color="#0a1c3a"/><stop offset="1" stop-color="#02040b"/></radialGradient>'+rocFmR('h','#6fc3ff',.5)+'</defs><circle cx="350" cy="170" r="150" fill="url(#h)"/><circle cx="350" cy="170" r="112" fill="url(#p)"/><path d="M262 118q50-22 98-8t72 4M250 150q70 14 120 2t88 10" stroke="#dff3ff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".28"/>',[0,0,1],[-16,-3,1.05]],
    ['<defs>'+rocFmR('e','#9fe8ff')+'</defs><g><ellipse cx="70" cy="86" rx="34" ry="7" fill="url(#e)"/><path d="M86 86l26-7 40 1 20 6-20 6-40 1z" fill="#c3ccd8"/><path d="M104 79l-12-13h9l22 13zM104 93l-12 12h9l22-12z" fill="#7f8b9b"/><path d="M150 82l12 3-12 1z" fill="#1c2c40"/></g>',[-60,16,.8],[230,-20,1.15]]];}},
  {g:'120,220,190',s:8,l:function(){return[
    ['<defs>'+rocFmG('a','#0c2a33','#3f7d7a','#a9d3bd')+rocFmR('b','#f4fff0')+'</defs>'+ROC_FM_BG('a')+'<circle cx="150" cy="62" r="58" fill="url(#b)" opacity=".7"/><circle cx="150" cy="62" r="17" fill="#f7fff2"/>',[0,0,1],[4,0,1]],
    ['<path d="'+rocFmPines(3,150,70,26)+'" fill="#35695f" opacity=".8"/>',[0,0,1],[-9,0,1]],
    ['<path d="'+rocFmPines(6,172,92,17)+'" fill="#17403d"/>',[0,0,1],[-20,0,1.01]],
    ['<defs>'+rocFmR('l','#ffcf70')+'</defs><path d="M-60 182Q200 168 540 184V210H-60Z" fill="#071a1c"/><circle cx="228" cy="164" r="30" fill="url(#l)" opacity=".85"/>'+rocFmMan(216,181,34,'#040e10')+'<circle cx="228" cy="164" r="2.6" fill="#fff0c0"/>',[-34,0,1.04],[26,0,1.04]]];}},
  {g:'255,190,120',s:7,l:function(){return[ // two people talking against a window
    ['<defs>'+rocFmG('a','#3a1d14','#8a4a24','#3a1d14')+rocFmR('b','#ffd9a0',.9)+'</defs>'+ROC_FM_BG('a')+'<rect x="180" y="6" width="130" height="150" fill="#ffd9a0"/><path d="M241 6h7v150h-7zM180 72h130v6h-130z" fill="#5a2f1a"/><ellipse cx="245" cy="84" rx="190" ry="130" fill="url(#b)" opacity=".5"/>',[0,0,1],[0,0,1.03]],
    ['<path d="M96 210c0-34 12-50 34-56 6-2 9-6 9-13-9-5-14-16-14-29 0-20 12-33 30-33 17 0 27 11 28 27 1 5 7 13 6 16s-6 2-6 5c1 8 0 17-9 18-4 0-7 0-7 4 0 6 4 8 10 10 24 7 34 22 36 51z" fill="#140806"/>',[-6,2,1],[5,0,1.06]],
    ['<path d="M404 210c0-30-10-46-32-53-7-2-10-6-10-13 10-7 16-19 16-34 0-22-13-35-31-35-18 0-29 12-29 30 0 5-7 12-6 15s6 3 6 6c-1 8 0 16 9 17 5 0 8 0 8 5 0 6-5 8-11 10-22 7-31 22-33 52z" fill="#1d0c08"/>',[8,0,1.02],[-4,2,1.06]]];}},
  {g:'255,120,50',s:5,l:function(){return[ // running away from an explosion
    ['<defs>'+rocFmG('a','#160a12','#5a1c14','#c4441a')+'</defs>'+ROC_FM_BG('a'),[0,0,1],[0,0,1]],
    ['<defs><radialGradient id="x"><stop offset="0" stop-color="#fffbe0"/><stop offset=".25" stop-color="#ffd257"/><stop offset=".55" stop-color="#ff7a1f" stop-opacity=".9"/><stop offset="1" stop-color="#a11d0c" stop-opacity="0"/></radialGradient></defs><circle cx="300" cy="120" r="105" fill="url(#x)"/><circle cx="246" cy="146" r="44" fill="url(#x)" opacity=".5"/><circle cx="362" cy="112" r="62" fill="url(#x)" opacity=".42"/><circle cx="318" cy="62" r="36" fill="url(#x)" opacity=".45"/>',[0,10,.35],[0,-6,1.35]],
    ['<g fill="#1a0806"><path d="M210 70l9-5 5 9-8 5zM390 60l12 2-3 10-10-2zM330 30l7 4-4 8-7-4zM250 36l10 1-2 9-9-2zM420 120l9-3 3 9-9 3z"/></g>',[0,0,.8],[0,16,1.5]],
    ['<path d="M-60 178Q240 168 540 180V210H-60Z" fill="#0c0405"/><g transform="translate(140 180) rotate(12)">'+rocFmMan(0,0,62,'#0c0405')+'<path d="M-6-44l-17 9 3 4 16-6zM8-44l14 12-4 3-14-9z" fill="#0c0405"/></g>',[30,0,1.02],[-40,2,1.12]]];}}
];
function rocFmT(m){return'translate('+m[0]/4.8+'%,'+m[1]/2+'%) scale('+m[2]+')';}
// every shot once in a mixed order, never the same one twice in a row (pure)
function rocFmOrder(last,rnd){
  const o=ROC_FM.map(function(_,i){return i;});for(let i=o.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1)),t=o[i];o[i]=o[j];o[j]=t;}
  if(o[0]===last)o.push(o.shift());return o;
}
function rocFmShot(f,i,still){
  const sh=ROC_FM[i],pre='f'+(f.n=(f.n||0)+1);
  f.pic.innerHTML=sh.l().map(function(l){
    return'<svg viewBox="0 0 480 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="transform:'+rocFmT(l[1])+'">'+l[0].replace(/id="(\w+)"/g,'id="'+pre+'$1"').replace(/url\(#(\w+)\)/g,'url(#'+pre+'$1)')+'</svg>';
  }).join('');
  f.spill.style.setProperty('--fm','rgba('+sh.g+',.34)');
  if(still)return;
  void f.pic.offsetWidth; // the start is painted, then it moves
  const L=sh.l();[].slice.call(f.pic.children).forEach(function(e,k){e.style.transition='transform '+(sh.s+.6)+'s linear';e.style.transform=rocFmT(L[k][2]);});
}
function rocFmRun(f){
  clearTimeout(f.t);f.halt=!f.box.isConnected;if(f.halt)return; // off the page: rocFilmWake goes on
  if(!f.o||!f.o.length)f.o=rocFmOrder(f.last,Math.random);
  const i=f.last=f.o.shift();if(!document.hidden)rocFmShot(f,i,false);
  f.t=setTimeout(function(){rocFmRun(f);},ROC_FM[i].s*1000);
}
// 8.23.0: `player` names one source or a list of them (pure)
function rocFmSrc(film){const p=film&&film.player;return(Array.isArray(p)?p:[p]).filter(function(x){return typeof x==='string'&&x;});}
// The picture one source has now, '' without one: a media player while it plays or is paused, or an image entity (8.23.0). The state
// of an image entity is the time of its picture, `unknown` when there is none; in the address it makes a new picture a new address (pure)
function rocFmPic(id,S){
  const p=S[id],u=p&&(p.attributes||{}).entity_picture;if(!u)return'';
  if(!/^image\./.test(id))return/^(playing|paused|buffering)$/.test(p.state)?u:'';
  return!p.state||/^(unknown|unavailable)$/.test(p.state)?'':u+(u.indexOf('?')<0?'?':'&')+'state='+encodeURIComponent(p.state);
}
// 8.19.0: the picture of what plays. Of several sources that have one: an image entity goes before a media player (8.23.1: a player
// changes with every pause, and what it shows of the same film is often only a small poster), then the one that changed last (pure)
function rocFmArt(film,S){
  let best='',at=-1,im=false;
  rocFmSrc(film).forEach(function(id){
    const u=rocFmPic(id,S);if(!u)return;
    const i=/^image\./.test(id),t=Date.parse(S[id].last_changed||'')||0;
    if(i!==im?i:t>at){im=i;at=t;best=u;}
  });
  return best;
}
// Home Assistant changes the token in an image's address every few minutes: still the same picture (pure)
function rocFmKey(u){return String(u||'').replace(/([?&])token=[^&]*&?/,'$1');}
// YouTube's hqdefault and its like are 4:3 with black bars above and below a wide picture: cut, not shown whole (pure)
function rocFmBars(url){return/\/\/i\d?\.ytimg\.com\/vi[^?]*\/(hq|sd)?(default|0)\.(jpg|webp)/.test(url);}
// what is on the screen: the picture of what plays, or `image`, or the drawn shots. The next picture loads first and then
// fades in over what is there; one that does not load is left out.
function rocFmFill(f,film,art,still){
  f.want=art;clearTimeout(f.lt);
  if(!art){
    f.art='';f.spill.classList.remove('art');f.box.classList.toggle('full',!!film.image);
    if(film.image){clearTimeout(f.t);const im=new Image();im.alt='';im.draggable=false;im.src=film.image;f.pic.textContent='';f.pic.appendChild(im);f.spill.style.setProperty('--fm','rgba(170,195,255,.28)');}
    else if(still)rocFmShot(f,0,true);else rocFmRun(f);
    return;
  }
  const im=new Image();im.alt='';im.draggable=false;
  im.onload=function(){
    if(f.want!==art||!f.on)return;
    clearTimeout(f.t);f.art=art;f.box.classList.add('full');
    const w=document.createElement('div'),old=[].slice.call(f.pic.children),tall=im.naturalWidth<im.naturalHeight*(f.tv?1.25:1.4)&&!rocFmBars(art); // a cover, a poster: whole, over itself out of focus
    w.className='roc-film-i'+(tall?' tall':'')+(still?' still':'');
    if(tall){const bg=im.cloneNode();bg.className='bg';w.appendChild(bg);}
    w.appendChild(im);f.pic.appendChild(w);
    f.spill.style.setProperty('--fma','url("'+art.replace(/["\\\n]/g,encodeURIComponent)+'")');f.spill.classList.add('art');
    void w.offsetWidth;w.classList.add('on');
    setTimeout(function(){old.forEach(function(e){e.remove();});},900);
  };
  im.onerror=function(){if(f.want===art&&f.on){f.bad=art;rocFmFill(f,film,'',still);}};
  im.src=art;
}
// 8.20.0: how strong the light around the screen is, 0 – 100 % (`film.light`, unset: 50)
function rocFmLight(film){const v=parseFloat(film.light);return isFinite(v)?'--fl:'+Math.max(0,Math.min(100,v))/100+';':'';}
// The film of one screen, on every state update of the room. `down`: the cloth is where it ends.
function rocFilm(card,g,el){
  if(!el.isConnected)return; // 8.19.0: drawn before it is on the page: rocFilmWake calls again
  const S=card._hass.states,ent=S[g.entity];
  let left=0,on=!!ent&&(ent.state==='closed'||Number((ent.attributes||{}).current_position)===0)&&(card._rocFilmTry||evalCond(g.film.when,S)); // _rocFilmTry: the studio shows it
  if(on&&g.travel){const r=rocTravel(true,Date.parse(ent.last_changed||''),Date.now(),g.travel);left=r.left;if(left>.05)on=false;}
  clearTimeout(el._rocFilmT);
  if(!on&&left>.05)el._rocFilmT=setTimeout(function(){if(el.isConnected&&card._hass)rocFilm(card,g,el);},left*1000+300); // when it is down
  const mini=!!(card._config&&(card._config._roc_mini||card._config._roc_ghost));
  rocFmDrive(el,g.film,on,on?rocFmArt(g.film,S):'',function(){return rocReducedMotion()||(mini&&el.getBoundingClientRect().width<110);}, // a stamp in the strip stands still, a tile of the overview does not
    function(){if(el.isConnected&&card._hass)rocFilm(card,g,el);},function(f){
      el.appendChild(f.box);
      // the light it throws: around the screen, under everything that lies on the photo later than the screen
      f.spill.style.cssText='top:'+el.style.top+';left:'+el.style.left+';width:'+el.style.width+';height:'+el.style.height+';z-index:'+el.style.zIndex+';'+rocFmLight(g.film);
      el.parentNode.insertBefore(f.spill,el);
    });
}
// What runs on one surface (a projection screen, a TV), kept on `h`: started, changed to another picture, ended.
// still(): no motion · again(): look once more (a picture that was gone for a moment) · put(f): where it goes
function rocFmDrive(h,film,on,art,still,again,put){
  let f=h._rocFilm;
  if(on&&f&&f.on){ // it runs: has what plays changed?
    if(art){f.gone=0;if(rocFmKey(art)!==rocFmKey(f.want)&&art!==f.bad)rocFmFill(f,film,art,f.still);return;}
    if(!f.want){if(f.halt)rocFmRun(f);return;}
    // a player loses its picture for a moment between two videos: the film comes back only after 6 s without one
    const at=Date.now();if(!f.gone)f.gone=at;clearTimeout(f.lt);
    if(at-f.gone<6000)f.lt=setTimeout(function(){if(f.on)again();},6050-(at-f.gone));
    else{f.gone=0;f.bad='';rocFmFill(f,film,'',f.still);}
    return;
  }
  if(on===!!(f&&f.on))return;
  if(!on){f.on=false;f.box.classList.remove('on');f.spill.classList.remove('on');clearTimeout(f.t);clearTimeout(f.lt);f.t=setTimeout(function(){f.box.remove();f.spill.remove();if(h._rocFilm===f)h._rocFilm=null;},900);return;}
  if(f){f.box.remove();f.spill.remove();clearTimeout(f.t);clearTimeout(f.lt);}
  const st=still();
  f=h._rocFilm={on:true,still:st,tv:!!h._rocTv,box:document.createElement('div'),pic:document.createElement('div'),spill:document.createElement('div')};
  f.box.className='roc-film';f.pic.className='roc-film-p';f.spill.className='roc-film-s'+(st?' still':'');f.box.appendChild(f.pic);
  put(f);
  rocFmFill(f,film,art,st);
  void f.box.offsetWidth;f.box.classList.add('on');f.spill.classList.add('on');
}
// the card came (back) to the page
function rocFilmWake(card){
  if(card._hass)(card._blindGaugeCfgs||[]).forEach(function(g){const el=g.film&&(card._gaugeEls||{})[g.id];if(el)rocFilm(card,g,el);});
}
const ROC_FILM_CSS='.roc-film{position:absolute;inset:0 4px 5px;background:#0a0b0e;overflow:hidden;opacity:0;transition:opacity .8s ease;pointer-events:none;}.roc-film.on{opacity:1;}'
  +'.roc-film-p{position:absolute;left:0;width:100%;top:4%;aspect-ratio:2.4;max-height:96%;overflow:hidden;}.roc-film-p>svg,.roc-film-p>img{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible;will-change:transform;}.roc-film-p>img{object-fit:cover;will-change:auto;}'
  +'.roc-film-s{position:absolute;pointer-events:none;opacity:0;transition:opacity 1.2s ease;}.roc-film-s::before{content:"";position:absolute;inset:-38% -32% -60%;background:radial-gradient(closest-side,var(--fm,rgba(170,195,255,.28)),transparent);animation:roc-film-f 2.3s steps(6) infinite alternate;}.roc-film-s.on{opacity:var(--fl,.5);}.roc-film-s.still::before{animation:none;}'
  +'.roc-film-i{position:absolute;inset:0;opacity:0;transition:opacity .8s ease;overflow:hidden;background:#0a0b0e;}.roc-film-i.on{opacity:1;}.roc-film-i>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;animation:roc-film-z 40s ease-in-out infinite alternate;}'
  +'.roc-film-i.tall>img{object-fit:contain;animation:none;}.roc-film-i.tall>img.bg{object-fit:cover;filter:blur(18px) brightness(.45);transform:scale(1.15);}.roc-film-i.still>img{animation:none;}'
  +'.roc-film-s.art::before{background:var(--fma) center/cover;filter:blur(36px) saturate(1.3);opacity:.34;animation:none;-webkit-mask-image:radial-gradient(closest-side,#000,transparent);mask-image:radial-gradient(closest-side,#000,transparent);}'
  +'@keyframes roc-film-z{from{transform:scale(1)}to{transform:scale(1.09) translate(1.2%,-1%)}}'
  +'@keyframes roc-film-f{0%{opacity:.82}18%{opacity:1}37%{opacity:.74}55%{opacity:.95}78%{opacity:.8}100%{opacity:1}}';
