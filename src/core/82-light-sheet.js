// ---- Hold on a light: its white, colour and presets · hold on the bulb: moods (v8.24.0) ----------------
// A low panel over the photo (the photo stays in sight: it shows what is being set). Presets and moods of the user's own are
// saved into the card's configuration on the dashboard, so that every tablet and phone has them; that needs an administrator.
//   presets: [2700, 4000, "#ff8a5c"]                          kelvin or a colour; without the key ROC_LS_PRESETS
//   moods:   [bright, film, {name: Reading, lights: {light.a: {brightness: 80, kelvin: 4000}, light.b: off}}]
const ROC_LS_PRESETS=[2700,3000,4000,6500,'#ff8a5c','#ff4d94','#b066ff','#4d8dff','#4de0a6'];
const ROC_LS_BASES=['bright','cozy','film','night','colors'];
// one of the built-in moods for these lights, in their order (pure): {id: x}
function rocLsBase(base,ids,S){
  const o={},n=ids.length,mid=Math.floor((n-1)/2),col=ids.every(function(id){return rocLcCaps(S[id]).col;});
  if(base==='colors'&&!col)return null;
  ids.forEach(function(id,i){
    const c=rocLcCaps(S[id]),w=function(b,k){return{on:true,b:b,k:rocLsClamp(k,c.kmin,c.kmax),rgb:null,fx:null};},r=function(b,h,s){return{on:true,b:b,k:null,rgb:rocLsHsv(h,s),fx:null};},no={on:false,b:0,k:null,rgb:null,fx:null},side=i<mid?0:i>mid?1:-1;
    o[id]=base==='bright'?w(1,6500):base==='cozy'?w(side<0&&n>1?.2:.45,2700):base==='night'?(i===mid?w(.02,2700):no)
      :base==='film'?(side<0&&n>1?no:c.col?(side<1?r(.18,18,.8):r(.18,215,.75)):w(.1,2700)):[r(.6,330,.75),r(.45,275,.75),r(.6,215,.8)][i%3];
  });
  return ROC_LS_BASES.indexOf(base)>=0?o:null;
}
// a light in the configuration ↔ {on, b, k | rgb} (pure)
function rocLsSpec(v,st){
  if(v===false||v===null||v===undefined||v==='off'||v===0)return{on:false,b:0,k:null,rgb:null,fx:null};
  if(v===true||v==='on'||v==='auto')return{on:true,b:1,k:null,rgb:null,fx:null,auto:true};
  if(typeof v!=='object')v={brightness:v};
  const b=rocHcNum(v.brightness),k=rocHcNum(v.kelvin),c=v.color?parseCssColor(String(v.color)):null,x=rocLsRead(st);
  return{on:!(b===0),b:isFinite(b)?rocLsClamp(b/100,0,1):(x.b||1),k:c?null:isFinite(k)?k:null,rgb:c?c.slice(0,3):null,fx:v.effect||null};
}
function rocLsUnspec(x){
  if(!x.on)return'off';
  const o={brightness:Math.max(1,Math.round(x.b*100))};if(x.rgb)o.color=rocLsHex(x.rgb);else if(x.k)o.kelvin=x.k;if(x.fx)o.effect=x.fx;return o;
}
function rocLsMoods(lc,ids,S,lang){
  const src=Array.isArray(lc&&lc.moods)?lc.moods:ROC_LS_BASES;
  return src.map(function(m){
    const o=typeof m==='string'?{base:m}:(m&&typeof m==='object'?m:{});
    const set=o.base?rocLsBase(o.base,ids,S):{};if(!set)return null;
    if(o.lights&&typeof o.lights==='object')Object.keys(o.lights).forEach(function(id){if(S[id])set[id]=rocLsSpec(o.lights[id],S[id]);});
    if(!Object.keys(set).length)return null;
    return{name:o.name||rocLsT(lang,'m_'+o.base),set:set};
  }).filter(Boolean);
}
function rocLsPresets(lc){
  return(Array.isArray(lc&&lc.presets)?lc.presets:ROC_LS_PRESETS).map(function(v){
    const n=typeof v==='number'?v:/^\d{4,5}$/.test(String(v))?+v:NaN;if(isFinite(n))return{k:n,css:'rgb('+kelvinToRgb(n).join(',')+')',v:n};
    const c=parseCssColor(String(v));return c?{rgb:c.slice(0,3),css:'rgb('+c.slice(0,3).join(',')+')',v:v}:null;}).filter(Boolean);
}
// ---- into the dashboard: the light_controls this strip comes from ----
// Only that one key of this one card is changed
function rocLsSave(card,mut){
  const T=function(k){return rocLsT(rocHcLang(card._hass),k);};
  return rocCfgSave(card,function(c){
    const cur=(card._config.rooms||[])[card._roomIdx],r=cur&&Array.isArray(c.rooms)?c.rooms.find(function(x){return x&&String(x.id)===String(cur.id);})||null:null;
    const own=r&&r.light_controls?r:c.light_controls?c:null;if(!own)throw new Error(T('e_card'));
    mut(own.light_controls);});
}
// this card in its dashboard, in the configuration as it is on the server now: `mut` changes it. Throws what to tell the user.
async function rocCfgSave(card,mut){
  const T=function(k,v){return rocLsT(rocHcLang(card._hass),k,v);},H=card._hass;
  if(!H.user||!H.user.is_admin)throw new Error(T('e_admin'));
  let host=card;while(host&&!(host!==card&&host.lovelace&&host.lovelace.config))host=host.assignedSlot||host.parentNode||host.host;
  const ll=host&&host.lovelace;
  if(ll&&((ll.mode&&ll.mode!=='storage')||(ll.rawConfig||ll.config).strategy))throw new Error(T('e_yaml'));
  const url=ll?(ll.urlPath==null?null:ll.urlPath):(function(){const m=String(location.pathname).split('/')[1]||'';return m==='lovelace'||!m?null:m;})();
  const conf=await H.callWS({type:'lovelace/config',url_path:url}),nc=rocClone(conf),want=JSON.stringify(card._rocRaw),same=[],key=[];
  const walk=function(v){
    if(!v||typeof v!=='object')return;
    if(v.type==='custom:room-overlay-card'){if(JSON.stringify(v)===want)same.push(v);if(cfgKey(v)===cfgKey(card._config))key.push(v);return;}
    for(const k in v)walk(v[k]);
  };
  walk(nc.views);
  const c=same.length===1?same[0]:!same.length&&key.length===1?key[0]:null;if(!c)throw new Error(T('e_card'));
  mut(c);
  if(ll&&typeof ll.saveConfig==='function')await ll.saveConfig(nc);
  else await H.callWS({type:'lovelace/config/save',url_path:url,config:nc});
}
function rocLsStore(card,mut,msg){
  const L=card._ls,T=function(k,v){return rocLsT(rocHcLang(card._hass),k,v);},old=JSON.stringify([card._lcCfg.moods,card._lcCfg.presets]);
  mut(card._lcCfg); // here at once
  rocLsNote(card,T('saving'));RocLsAgain={key:cfgKey(card._config),id:L&&L.id,msg:msg||T('saved'),at:Date.now()};
  return rocLsSave(card,mut).then(function(){rocLsNote(card,msg||T('saved'));},function(e){
    RocLsAgain=null;const o=JSON.parse(old,function(k,v){return v;});[['moods',o[0]],['presets',o[1]]].forEach(function(p){if(p[1]==null)delete card._lcCfg[p[0]];else card._lcCfg[p[0]]=p[1];});
    const m=(e&&e.message)||String(e);rocLsRender(card);rocLsNote(card,[T('e_admin'),T('e_yaml'),T('e_card')].indexOf(m)>=0?m:T('e_err',{e:m}));
  });
}
function rocLsNote(card,t){const L=card._ls,n=L&&L.el&&L.el.querySelector('[data-ls-note]');if(!n)return;n.textContent=t;clearTimeout(L.nt);L.nt=setTimeout(function(){n.textContent='';},6000);}
// ---- the panel ----
const ROC_LS_CSS='.roc-ls-bd{position:absolute;inset:0;z-index:410;background:transparent;}'
  +'.roc-ls{position:absolute;z-index:411;left:0;right:0;bottom:8px;margin:0 auto;width:min(860px,calc(100% - 16px));max-height:calc(100% - 16px);overflow-y:auto;box-sizing:border-box;background:rgba(14,17,22,.95);border:1px solid rgba(255,255,255,.14);border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.5);color:#f1f3f6;padding:14px;font:15px/1.4 var(--paper-font-body1_-_font-family,Roboto,system-ui,sans-serif);user-select:none;-webkit-user-select:none;}'
  +'.roc-ls *{box-sizing:border-box;min-width:0}.roc-ls button,.roc-ls input,.roc-ls select{font:inherit;color:inherit}.roc-ls button{cursor:pointer}.roc-ls :focus-visible{outline:2px solid #ffb35c;outline-offset:2px}'
  +'.ls-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}.ls-h strong{font-size:18px;font-weight:600;margin-right:auto}.ls-h strong small{font-size:14px;font-weight:400;color:#a3abb8;margin-left:10px;font-variant-numeric:tabular-nums}'
  +'.ls-p{min-height:44px;padding:0 16px;border-radius:22px;border:1px solid rgba(255,255,255,.14);background:#1a1f27}.ls-p[aria-pressed=true]{background:#ffb35c;border-color:#ffb35c;color:#1b1206;font-weight:500}.ls-p:disabled{opacity:.4;cursor:default}'
  +'.ls-x{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:#1a1f27;font-size:20px!important;line-height:1;padding:0}'
  +'.ls-2{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px}.ls-pad{position:relative;height:190px;border-radius:14px;touch-action:none;cursor:crosshair}'
  +'.ls-pad i{position:absolute;width:30px;height:30px;margin:-15px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px rgba(0,0,0,.55);pointer-events:none}.ls-pad em{position:absolute;font-style:normal;font-size:13px;font-weight:500;color:#fff;text-shadow:0 1px 3px #000,0 0 6px #000;pointer-events:none}'
  +'.ls-br{position:relative;height:36px;border-radius:18px;touch-action:none;cursor:ew-resize;border:1px solid rgba(255,255,255,.14)}.ls-pad+.ls-br{margin-top:10px}.ls-br i{position:absolute;top:4px;width:8px;height:26px;margin-left:-4px;border-radius:4px;background:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.6);pointer-events:none}'
  +'.ls-l{font-size:14px;color:#a3abb8;margin:0 0 8px}.ls-d{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px}.ls-d button{width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.25);padding:0}.ls-d .add{background:none;border-style:dashed;font-size:22px!important;line-height:1}'
  +'.ls-r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ls-r select{min-height:44px;border-radius:22px;border:1px solid rgba(255,255,255,.14);background:#1a1f27;padding:0 12px;max-width:100%}.ls-n{font-size:14px;color:#ffd7a3;min-height:0}.ls-n:not(:empty){margin-top:10px}'
  +'.ls-m{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px}.ls-m>button{background:#1a1f27;border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px;text-align:left;font-weight:500}'
  +'.ls-m .g{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px;height:64px;margin-bottom:8px}.ls-m .g i{position:relative;border-radius:8px;background:#05070a;border:1px solid rgba(255,255,255,.12);overflow:hidden}.ls-m .g u{position:absolute;left:0;right:0;bottom:0;border-radius:7px}'
  +'.ls-m .add{border-style:dashed;color:#a3abb8}.ls-m .add .g{display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:400}.ls-f{display:flex;gap:8px;margin-top:12px}.ls-f input{flex:1;min-height:44px;border-radius:22px;border:1px solid rgba(255,255,255,.2);background:#0c0f13;padding:0 16px;user-select:text;-webkit-user-select:text}'
  +'.roc-ls.nar{padding:12px}.nar .ls-h{padding-right:52px;position:relative}.nar .ls-h strong{flex:1 0 100%;line-height:44px}.nar .ls-x{position:absolute;right:0;top:0}.nar .ls-p{padding:0 13px}.nar .ls-2{grid-template-columns:1fr;gap:12px}.nar .ls-pad{height:150px}.nar .ls-m{grid-template-columns:repeat(3,minmax(0,1fr))}.nar .ls-m .g{height:48px}';
function rocLsOpen(card,id,msg){
  const wrap=card.shadowRoot&&card.shadowRoot.querySelector('.wrap'),lc=card._lcCfg;if(!wrap||!card._hass||!lc||card._config._roc_mini||card._config._roc_ghost)return;
  if(id&&!card._hass.states[id])return;
  rocLsClose(card);if(card._heat)rocHcClose(card);if(card._hp)rocHpClose(card);if(card._xp)rocXpClose(card);if(card._hs)rocHsClose(card);if(card._ad)rocAdClose(card);if(card._lc)rocLcClose(card);
  const L=card._ls={id:id||null,tab:null,lang:rocHcLang(card._hass)};
  const bd=document.createElement('div');bd.className='roc-ls-bd';
  // the finger that held the pill is still down when the panel opens; its release ends as a click on whatever is there now — only a press that began here counts
  const own=function(e){return e.detail===0||L.press;};bd.addEventListener('pointerdown',function(){L.press=true;});bd.addEventListener('click',function(e){if(own(e))rocLsClose(card);});
  const el=document.createElement('div');el.className='roc-ls'+(wrap.clientWidth&&wrap.clientWidth<640?' nar':'');el.setAttribute('role','dialog');
  L.el=el;L.bd=bd;
  rocPanelAttach(card,wrap,bd,el);
  if(!card._lsKey){card._lsKey=function(e){if(e.key==='Escape'&&card._ls){e.stopPropagation();rocLsClose(card);}};document.addEventListener('keydown',card._lsKey);}
  el.addEventListener('pointerdown',function(e){L.press=true;e.stopPropagation();});el.addEventListener('click',function(e){if(!own(e)){e.stopImmediatePropagation();e.preventDefault();}e.stopPropagation();});
  rocLsRender(card);if(msg)rocLsNote(card,msg);
  const f=el.querySelector('.ls-x');if(f)try{f.focus({preventScroll:true});}catch(_){}
}
function rocLsClose(card){
  const L=card&&card._ls;if(!L)return;card._ls=null;clearTimeout(L.nt);
  if(L.el)L.el.remove();if(L.bd)L.bd.remove();
  if(card._lsKey){document.removeEventListener('keydown',card._lsKey);card._lsKey=null;}
}
function rocLsRender(card){const L=card._ls;if(!L||!L.el)return;if(L.id)rocLsLamp(card);else rocLsRoom(card);rocLsSync(card);}
const rocLsHead=function(name,mid,T){return'<style>'+ROC_LS_CSS+'</style><div class="ls-h"><strong>'+rocHcEsc(name)+'<small data-ls-v></small></strong>'+mid+'<button class="ls-x" type="button" data-ls="close" aria-label="'+rocHcEsc(T('close'))+'">×</button></div>';};
function rocLsName(card,id){const e=lcNormEnts(card._lcCfg).find(function(x){return x.entity===id;}),s=card._hass.states[id];return(e&&e.name)||(s&&s.attributes.friendly_name)||id;}
// ---- one light ----
function rocLsLamp(card){
  const L=card._ls,id=L.id,st=card._hass.states[id],c=rocLcCaps(st),x=rocLsNow(card,id),lc=card._lcCfg,T=function(k,v){return rocLsT(L.lang,k,v);},E=rocHcEsc;
  if(!L.tab)L.tab=c.col&&(x.rgb||!c.ct)?'colour':'white';
  const w=L.tab==='white',btn=function(k,a,t,on){return'<button class="ls-p" type="button" data-ls="'+k+'"'+(a?' data-v="'+E(a)+'"':'')+(on===undefined?'':' aria-pressed="'+on+'"')+'>'+E(t)+'</button>';};
  const fxs=Array.isArray(st.attributes.effect_list)?st.attributes.effect_list.filter(function(f){return!/^(none|off)$/i.test(f);}):[],oth=rocLsLights(lc).filter(function(i){return i!==id;}),adm=!!(card._hass.user&&card._hass.user.is_admin);
  const pre=c.ct||c.col?rocLsPresets(lc).filter(function(p){return p.k?c.ct||c.col:c.col;}):[];L.pre=pre;
  L.el.setAttribute('aria-label',rocLsName(card,id));
  L.el.innerHTML=rocLsHead(rocLsName(card,id),btn('auto','',T('auto'),false)+(c.ct&&c.col?btn('tab','white',T('white'),w)+btn('tab','colour',T('colour'),!w):''),T)
    +'<div class="ls-2"><div>'
    +(c.ct||c.col?'<div class="ls-pad" data-ls-pad role="application" tabindex="0" aria-label="'+E(w?T('bright')+' × '+T('white'):T('colour'))+'" style="background:'+(w?'linear-gradient(90deg,#000,transparent),linear-gradient(#cfe0ff,#fff 45%,#ffb35c)':'linear-gradient(transparent,#fff),linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)')+'"><i></i>'
      +(w?'<em style="left:12px;top:8px">'+E(T('cold_l'))+'</em><em style="left:12px;bottom:8px">'+E(T('warm_l'))+'</em><em style="right:12px;bottom:8px">'+E(T('more_l'))+'</em>':'')+'</div>':'')
    +(c.dim&&(!w||!(c.ct||c.col))?'<div class="ls-br" data-ls-br role="slider" tabindex="0" aria-label="'+E(T('bright'))+'" aria-valuemin="1" aria-valuemax="100"><i></i></div>':'')
    +'</div><div>'
    +(pre.length?'<p class="ls-l">'+E(T('presets'))+'</p><div class="ls-d">'+pre.map(function(p,i){return'<button type="button" data-ls="pre" data-v="'+i+'" aria-label="'+E(p.k?p.k+' K':p.v)+'" title="'+E(p.k?p.k+' K':p.v)+'" style="background:'+p.css+'"></button>';}).join('')
      +(adm?'<button type="button" class="add" data-ls="addpre" aria-label="'+E(T('add_preset'))+'" title="'+E(T('add_preset'))+'">+</button>':'')+'</div>':'')
    +'<div class="ls-r">'+(fxs.length?'<select data-ls-fx aria-label="'+E(T('effect'))+'"><option value="">'+E(T('no_effect'))+'</option>'+fxs.map(function(f){return'<option'+(x.fx===f?' selected':'')+'>'+E(f)+'</option>';}).join('')+'</select>':'')
    +(oth.length?btn('others','',T('others')):'')+btn('more','',T('more'))+'</div></div></div><div class="ls-n" data-ls-note role="status"></div>';
  rocLsActs(card);
  const pad=L.el.querySelector('[data-ls-pad]'),br=L.el.querySelector('[data-ls-br]'),k0=c.kmin,k1=c.kmax;
  const from=function(){const o=Object.assign({},rocLsNow(card,id),{on:true,fx:null});if(!(o.b>.01))o.b=.5;return o;};
  if(pad)rocLsSlide(card,id,pad,w?'bc':'c',function(px,py){const o=from();
    if(w){o.b=rocLsClamp(px,.01,1);o.k=Math.round((k1-py*(k1-k0))/50)*50;o.rgb=null;}else{o.rgb=rocLsHsv(px*359,1-py*.95);o.k=null;}return o;},w?[.05,.05]:[.03,.06],function(){const o=rocLsNow(card,id);
      if(w)return[o.b,(k1-(o.k||3000))/Math.max(1,k1-k0)];const h=rocLsHs(o.rgb||[255,0,0]);return[h[0]/359,(1-h[1])/.95];});
  if(br)rocLsSlide(card,id,br,'b',function(px){const o=from();o.b=rocLsClamp(px,.01,1);return o;},[.05,0],function(){return[rocLsNow(card,id).b,0];});
  const fx=L.el.querySelector('[data-ls-fx]');if(fx)fx.addEventListener('change',function(){rocLsKeep(card,[id]);
    const o=from();if(fx.value){o.fx=fx.value;rocLsCall(card,'light','turn_on',{entity_id:id,effect:fx.value});}
    else{const s={};s[id]=Object.assign(o,o.k||o.rgb?{}:{k:3000});rocLsSend(card,s);}});
}
// a pad or a bar: sent twice a second while it is dragged and once at the end; arrows move it by `step`
function rocLsSlide(card,id,el,what,at,step,pos){
  let d=null;
  const pick=function(e){const r=el.getBoundingClientRect();return at(rocLsClamp((e.clientX-r.left)/r.width,0,1),rocLsClamp((e.clientY-r.top)/r.height,0,1));};
  const mv=function(e){d.x=pick(e);rocLsShow(card,id,d.x,true);rocLsPaint(card);const n=Date.now();if(n-d.at>550){d.at=n;const s={};s[id]=d.x;rocLsSend(card,s,what,{live:true});}};
  const off0=function(){return rocLsNow(card,id).on?what:'bc';};
  el.addEventListener('pointerdown',function(e){if(e.button>0||d)return;e.preventDefault();rocLsKeep(card,[id]);what=off0()==='bc'?'bc':what;d={id:e.pointerId,at:Date.now(),x:null};try{el.setPointerCapture(e.pointerId);}catch(_){}mv(e);});
  el.addEventListener('pointermove',function(e){if(d&&e.pointerId===d.id)mv(e);});
  ['pointerup','pointercancel'].forEach(function(t){el.addEventListener(t,function(e){if(!d||e.pointerId!==d.id)return;const s={};s[id]=d.x;d=null;rocLsSend(card,s,what);rocLsPaint(card);});});
  el.addEventListener('keydown',function(e){const k={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!k)return;e.preventDefault();
    const p=pos(),s={};rocLsKeep(card,[id]);s[id]=at(rocLsClamp(p[0]+k[0]*step[0],0,1),rocLsClamp(p[1]+k[1]*step[1],0,1));rocLsSend(card,s,off0());rocLsPaint(card);});
}
// ---- the whole room ----
function rocLsRoom(card){
  const L=card._ls,lc=card._lcCfg,S=card._hass.states,T=function(k,v){return rocLsT(L.lang,k,v);},E=rocHcEsc,ids=rocLsLights(lc).filter(function(id){return S[id];}),adm=!!(card._hass.user&&card._hass.user.is_admin);
  const a=rocLsAll(lc)||{},name=a.name||T('room');L.moods=rocLsMoods(lc,ids,S,L.lang);L.el.setAttribute('aria-label',name);
  const bars=function(set){return'<span class="g">'+ids.map(function(id){const x=set[id]||{on:false,b:0},c=x.on?rocLsRgb(x,null).map(Math.round).join(','):'';return'<i>'+(x.on?'<u style="height:'+Math.max(10,x.b*100).toFixed(0)+'%;background:linear-gradient(rgb('+c+'),rgba('+c+',.45));box-shadow:0 0 12px rgba('+c+',.6)"></u>':'')+'</i>';}).join('')+'</span>';};
  L.el.innerHTML=rocLsHead(name,'<button class="ls-p" type="button" data-ls="auto" aria-pressed="false">'+E(T('auto'))+'</button><button class="ls-p" type="button" data-ls="undo">'+E(T('undo'))+'</button>',T)
    +'<div class="ls-m">'+L.moods.map(function(m,i){return'<button type="button" data-ls="mood" data-v="'+i+'">'+bars(m.set)+E(m.name)+'</button>';}).join('')
    +(adm?'<button type="button" class="add" data-ls="addmood"><span class="g">+</span>'+E(T('save'))+'</button>':'')+'</div><div data-ls-form></div><div class="ls-n" data-ls-note role="status"></div>';
  rocLsActs(card);
}
function rocLsActs(card){
  const L=card._ls,el=L.el;if(L.wired)return;L.wired=true;
  const T=function(k,v){return rocLsT(L.lang,k,v);};
  el.addEventListener('click',function(e){
    const b=e.target.closest&&e.target.closest('[data-ls]');if(!b||!card._ls)return;
    const k=b.getAttribute('data-ls'),v=b.getAttribute('data-v'),id=L.id,S=card._hass.states,lc=card._lcCfg,all=rocLsLights(lc).filter(function(i){return S[i]&&S[i].state!=='unavailable';}),ids=id?[id]:all;
    if(k==='close')rocLsClose(card);
    else if(k==='tab'){L.tab=v;rocLsRender(card);}
    else if(k==='auto'){rocLsKeep(card,ids);rocLsAuto(card,ids);if(id){L.tab='white';rocLsRender(card);}rocLsPaint(card);}
    else if(k==='pre'){const p=L.pre[+v],x=Object.assign({},rocLsNow(card,id),{on:true,fx:null,k:p.k||null,rgb:p.rgb||null}),was=rocLsNow(card,id).on;if(!(x.b>.01))x.b=.5;
      rocLsKeep(card,[id]);const s={};s[id]=x;rocLsSend(card,s,was?'c':'bc');const c=rocLcCaps(S[id]);if(c.ct&&c.col)L.tab=p.k?'white':'colour';rocLsRender(card);rocLsPaint(card);}
    else if(k==='addpre'){const x=rocLsNow(card,id),st=S[id],val=x.rgb?rocLsHex(x.rgb):x.k||rocLsHex(rocLsRgb(x,st));
      rocLsStore(card,function(c){c.presets=(Array.isArray(c.presets)?c.presets:ROC_LS_PRESETS).filter(function(p){return String(p)!==String(val);}).concat([val]);});rocLsRender(card);rocLsNote(card,T('saving'));}
    else if(k==='others'){const x=rocLsNow(card,id),s={};all.forEach(function(i){if(i!==id)s[i]=Object.assign({},x);});rocLsKeep(card,all);rocLsSend(card,s);rocLsPaint(card);}
    else if(k==='more')card._exec({action:'more-info',entity:id});
    else if(k==='undo'){if(rocLsUndoLast(card))rocLsPaint(card);}
    else if(k==='mood'){const set={},auto=[];const m=L.moods[+v];if(!m)return;rocLsKeep(card,all);
      Object.keys(m.set).forEach(function(i){if(m.set[i].auto)auto.push(i);else set[i]=m.set[i];});rocLsSend(card,set);if(auto.length)rocLsAuto(card,auto);rocLsPaint(card);}
    else if(k==='addmood'){const f=el.querySelector('[data-ls-form]'),n=(Array.isArray(lc.moods)?lc.moods:[]).filter(function(m){return m&&m.lights;}).length+1;
      f.innerHTML='<div class="ls-f"><input type="text" maxlength="24" value="'+rocHcEsc(T('mine',{n:n}))+'" aria-label="'+rocHcEsc(T('name_ph'))+'"><button class="ls-p" type="button" data-ls="savemood">'+rocHcEsc(T('save'))+'</button></div>';
      const i=f.querySelector('input');i.focus();i.select();i.addEventListener('keydown',function(ev){ev.stopPropagation();if(ev.key==='Enter')f.querySelector('button').click();if(ev.key==='Escape')f.innerHTML='';});}
    else if(k==='savemood'){const i=el.querySelector('[data-ls-form] input'),name=(i&&i.value.trim())||T('mine',{n:1}),lights={};all.forEach(function(x){lights[x]=rocLsUnspec(rocLsNow(card,x));});
      rocLsStore(card,function(c){const l=(Array.isArray(c.moods)?c.moods:ROC_LS_BASES).slice(),o={name:name,lights:lights},at=l.findIndex(function(m){return m&&typeof m==='object'&&m.name===name;});if(at>=0)l[at]=Object.assign({},l[at],o);else l.push(o);c.moods=l;});
      rocLsRender(card);rocLsNote(card,T('saving'));}
  });
}
// the open panel follows the lights
function rocLsSync(card){
  const L=card._ls;if(!L||!L.el)return;
  if(!L.el.isConnected){const w=card.shadowRoot&&card.shadowRoot.querySelector('.wrap');if(!w)return;rocPanelAttach(card,w,L.bd,L.el);} // the card was drawn anew under it
  const q=function(s){return L.el.querySelector(s);},S=card._hass.states,T=function(k){return rocLsT(L.lang,k);},lc=card._lcCfg;
  const ids=L.id?[L.id]:rocLsLights(lc).filter(function(i){return S[i];}),lit=ids.filter(function(i){return rocLsNow(card,i).on;});
  const au=q('[data-ls="auto"]');if(au)au.setAttribute('aria-pressed',String(lit.length>0&&lit.every(function(i){return rocLsIsAuto(card,i);})));
  const un=q('[data-ls="undo"]');if(un)un.disabled=!(card._lsUndo&&card._lsUndo.length);
  if(!L.id)return;
  const st=S[L.id],x=rocLsNow(card,L.id),c=rocLcCaps(st),v=q('[data-ls-v]'),pad=q('[data-ls-pad]>i'),br=q('[data-ls-br]'),rgb=rocLsRgb(x,st).map(Math.round),css='rgb('+rgb.join(',')+')';
  if(v)v.textContent=x.on?(c.dim?Math.max(1,Math.round(x.b*100))+' %':T('on'))+(x.k?' · '+x.k.toLocaleString(L.lang)+' K':x.rgb?' · '+T('color'):''):T('off');
  if(pad){const w=L.tab==='white';pad.style.background=css;
    if(w){pad.style.left=x.b*100+'%';pad.style.top=rocLsClamp((c.kmax-(x.k||3000))/Math.max(1,c.kmax-c.kmin),0,1)*100+'%';pad.style.opacity=x.on&&!x.rgb?1:0;}
    else{const h=rocLsHs(x.rgb||[255,0,0]);pad.style.left=h[0]/359*100+'%';pad.style.top=rocLsClamp((1-h[1])/.95,0,1)*100+'%';pad.style.opacity=x.on&&x.rgb?1:0;}}
  if(br){br.style.background='linear-gradient(90deg,#000,'+css+')';br.firstChild.style.left=rocLsClamp(x.b*100,2,98)+'%';br.setAttribute('aria-valuenow',String(Math.round(x.b*100)));}
}
