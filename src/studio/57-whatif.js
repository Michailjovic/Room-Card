// ---- What if… (8.2.0): the canvas at night, in the rain, with the blinds down ---------------------
// Only the canvas card gets these states; the forms, the entity pickers and Home Assistant keep the
// real ones, and nothing of it is written into the config. Values Home Assistant computes itself
// (templates) and actions run in Live mode stay real.
const RS_WI={
  sun:[['night',-20],['dusk',1],['day',35]],
  weather:['sunny','partlycloudy','cloudy','fog','rainy','pouring','lightning-rainy','lightning','hail','snowy','snowy-rainy','windy'],
  blind:[['open',100],['half',50],['closed',0]],
  light:[['off','off'],['on','on']],
  film:[['on','on']],
  heat:[['on','on']], // 8.28.0: the water heaters heat, 8.29.0: the boilers too, 8.31.0: everything of RS_SEE works
  off:[['on','on']], // 8.33.0: a TV on its way to turning itself off
  lit:[['on','on']], // 8.24.0: the lit surfaces shine, for as long as their corners or glow are being set
};
// the entities of a config by domain, embedded cards included
function rsWiEntities(cfg){
  const out={cover:new Set(),light:new Set()};
  (rsJ(cfg).match(/"(cover|light)\.[a-z0-9_]+"/g)||[]).forEach(function(x){const id=x.slice(1,-1);out[id.split('.')[0]].add(id);});
  // a switch in the light strip is a lamp too
  const lamps=function(o){((o&&o.light_controls&&o.light_controls.entities)||[]).forEach(function(e){const id=e&&typeof e==='object'?e.entity:e;if(typeof id==='string')out.light.add(id);});};
  lamps(cfg);(Array.isArray(cfg.rooms)?cfg.rooms:[]).forEach(lamps);
  return out;
}
function rsWiFilms(cfg){
  const out=[],l=function(o){((o&&o.blinds)||[]).forEach(function(b){if(b&&b.film&&typeof b.entity==='string')out.push(b);});};
  l(cfg);(Array.isArray(cfg.rooms)?cfg.rooms:[]).forEach(l);return out;
}
// is there anything a film can run on: a screen, or a TV (8.21.0)
function rsWiFilm(cfg){return rsWiFilms(cfg).length>0||[cfg].concat(Array.isArray(cfg.rooms)?cfg.rooms:[]).some(function(o){return((o&&o.elements)||[]).some(rsIsTv);});}
// Home Assistant's state object with the assumed states in it; `wi`: {sun, weather, blind, light}
function rsWiHass(h,wi,cfg){
  if(!h||!h.states||!Object.keys(wi).length)return h;
  const s=Object.assign({},h.states),ent=rsWiEntities(cfg);
  const put=function(id,state,attr){const o=s[id];s[id]=Object.assign({entity_id:id},o,{state:state,attributes:Object.assign({},o&&o.attributes,attr)});};
  const val=function(k){return RS_WI[k].find(function(x){return x[0]===wi[k];})[1];};
  if(wi.sun!==undefined)put('sun.sun',val('sun')>0?'above_horizon':'below_horizon',{elevation:val('sun')});
  const night=(wi.sun!==undefined?val('sun'):parseFloat(s['sun.sun']&&s['sun.sun'].attributes&&s['sun.sun'].attributes.elevation))<-4;
  Object.keys(s).forEach(function(id){
    if(id.indexOf('weather.')!==0)return;
    if(wi.weather!==undefined)put(id,wi.weather==='sunny'&&night?'clear-night':wi.weather,{cloud_coverage:undefined});
    else if(night&&s[id].state==='sunny')put(id,'clear-night',{});
    else if(!night&&s[id].state==='clear-night')put(id,'sunny',{});
  });
  if(wi.blind!==undefined)ent.cover.forEach(function(id){put(id,val('blind')?'open':'closed',{current_position:val('blind')});});
  if(wi.light!==undefined)ent.light.forEach(function(id){
    const a=(s[id]&&s[id].attributes)||{};
    put(id,wi.light,wi.light==='on'&&id.indexOf('light.')===0?{brightness:a.brightness||255,color_temp_kelvin:a.color_temp_kelvin||(a.rgb_color?null:3000)}:{});
  });
  // 8.20.0: the film runs — every screen that has one is down, and has been for a while
  if(wi.film!==undefined)rsWiFilms(cfg).forEach(function(b){put(b.entity,'closed',{current_position:0});s[b.entity].last_changed=new Date(Date.now()-36e5).toISOString();});
  return Object.assign(Object.create(Object.getPrototypeOf(h)),h,{states:s},wi.film!==undefined?{_rocFilm:true}:null,wi.lit!==undefined?{_rocLit:true}:null,wi.heat!==undefined?{_rocHeat:true}:null,wi.off!==undefined?{_rocOff:rsWiHass.at=rsWiHass.at||Date.now()}:null);
}
RocStudio.prototype._canvasHass=function(){return this.wi?rsWiHass(this.hass,this.wi,this.work):this.hass;};
RocStudio.prototype._wiName=function(k,v){
  if(k!=='weather')return this.t('wi_'+k+'_'+v);
  const l=this.hass&&this.hass.localize&&this.hass.localize('component.weather.entity_component._.state.'+v);
  return l||v.replace(/-/g,' ');
};
// {sun:'night', …} is merged in; an undefined value goes back to the real state; null: all real
RocStudio.prototype.setWhatIf=function(p){
  const n=p===null?{}:Object.assign({},this.wi,p);
  Object.keys(n).forEach(function(k){if(n[k]===undefined)delete n[k];});
  if(rsJ(n)===rsJ(this.wi||{}))return;
  this.wi=Object.keys(n).length?n:null;
  if(this._card){this._card._rocFilmTry=!!(this.wi&&this.wi.film);if(this.hass)this._card.hass=this._canvasHass();}
  this._wiDraw();
};
// 8.20.0: a value tried on the canvas while its slider moves; nothing of it is written
RocStudio.prototype._tryOut=function(k,v){
  if(k==='off'){const on=this.wi&&this.wi.off;rsWiHass.at=0;this.setWhatIf({off:on?undefined:'on',film:on?undefined:'on'});return;} // 8.33.0
  if(k==='heat'){this.setWhatIf({heat:this.wi&&this.wi.heat?undefined:'on'});return;} // 8.28.0
  if(k&&k.indexOf('whSpot')===0){const q=this.sel,i=q&&this._findItem(q.type,q.id),e=i&&this._card&&this._card._cardEls[q.id],p=k.split(':'),a=i&&i.item.card[p[1]];if(e&&Array.isArray(a)){const b=a.slice();b[+p[2]]=v;e.setConfig(Object.assign({},i.item.card,{[p[1]]:b}));}return;}
  if(k==='whGlow'){const q=this.sel,i=q&&this._findItem(q.type,q.id),e=i&&this._card&&this._card._cardEls[q.id];if(e&&rsSee(i.item))e.setConfig(Object.assign({},i.item.card,{glow:v}));return;}
  if(k==='rlGlow'||k==='rlRadius'){ // 8.24.0: a lit surface, with the value of its slider
    const s=this.sel,f=s&&this._findItem(s.type,s.id),el=f&&this._card&&this._card._cardEls[s.id];this.setWhatIf({lit:'on'});
    if(el&&rsIsRl(f.item)){const c=Object.assign({},f.item.card);c[k==='rlGlow'?'glow':'radius']=v;el.setConfig(c);}
    return;
  }
  if(k==='film'&&this.wi&&this.wi.film){this.setWhatIf({film:undefined});return;} // the button again: back to what is real
  this.setWhatIf({film:'on',blind:undefined});
  if(k==='filmLight'&&this._card&&this._card.shadowRoot)[this._card.shadowRoot].concat([...this._card.shadowRoot.querySelectorAll('room-tv-screen')].map(function(x){return x.shadowRoot;})).flatMap(function(x){return x?[...x.querySelectorAll('.roc-film-s')]:[];}).forEach(function(x){x.style.setProperty('--fl',String(v/100));});
};
RocStudio.prototype._wiBuild=function(){
  const self=this;
  this._wiBtn=rsEl('button',{type:'button',class:'btn sm wi-t','data-act':'whatif','aria-expanded':'false',title:this.t('wi_hint'),onclick:function(){self._wiOpen=!self._wiOpen;self._wiDraw();}});
  this._wiBox=rsEl('div',{class:'wi',role:'group','aria-label':this.t('wi')});
  this._wiDraw();
};
RocStudio.prototype._wiDraw=function(){
  const self=this,b=this._wiBtn,box=this._wiBox;if(!b)return;
  const wi=this.wi||{},on=Object.keys(wi);
  b.innerHTML='';b.appendChild(rsIcon('mdi:theme-light-dark'));
  // what is assumed is always named, also while the row is folded: the canvas is not the real state
  b.appendChild(rsEl('span',{text:this.t('wi')+(on.length?': '+['sun','weather','blind','light','film','off','lit','heat'].filter(function(k){return wi[k]!==undefined;}).map(function(k){return self._wiName(k,wi[k]);}).join(', '):'')}));
  b.classList.toggle('on',on.length>0);b.setAttribute('aria-expanded',String(!!this._wiOpen));
  box.hidden=!this._wiOpen;
  const act=this._sr&&this._sr.activeElement,keep=act&&box.contains(act)?act.getAttribute('data-wi'):null;
  box.innerHTML='';if(!this._wiOpen)return;
  const seg=function(k){
    const s=rsEl('span',{class:'seg',role:'group','aria-label':self.t('wi_'+k)});
    [undefined].concat(RS_WI[k].map(function(x){return x[0];})).forEach(function(v){
      s.appendChild(rsEl('button',{type:'button','data-wi':k+':'+(v||'real'),'aria-pressed':String(wi[k]===v),onclick:function(){const p={};p[k]=v;self.setWhatIf(p);}},[v?self._wiName(k,v):self.t('wi_real')]));
    });
    return s;
  };
  const row=function(k,w){box.appendChild(rsEl('span',{class:'wi-f'},[rsEl('span',{class:'wi-l',text:self.t('wi_'+k)}),w]));};
  row('sun',seg('sun'));
  const sel=rsEl('select',{'data-wi':'weather','aria-label':this.t('wi_weather'),onchange:function(){self.setWhatIf({weather:sel.value||undefined});}});
  sel.appendChild(rsEl('option',{value:'',text:this.t('wi_real')}));
  RS_WI.weather.forEach(function(v){sel.appendChild(rsEl('option',{value:v,text:self._wiName('weather',v)}));});
  sel.value=wi.weather||'';row('weather',sel);
  row('blind',seg('blind'));row('light',seg('light'));if(wi.film||rsWiFilm(this.work))row('film',seg('film'));
  if(on.length)box.appendChild(rsEl('button',{type:'button',class:'btn sm','data-wi':'reset',onclick:function(){self.setWhatIf(null);}},[rsIcon('mdi:restore'),rsEl('span',{text:this.t('wi_reset')})]));
  if(keep){const f=box.querySelector('[data-wi="'+keep+'"]')||b;try{f.focus({preventScroll:true});}catch(_){}}
};
