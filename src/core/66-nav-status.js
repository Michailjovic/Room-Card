// ----- The state of the home in the room strip (v8.6.0) ------------------------------------------
// nav.status: true | {main: tariff} — one tile at the end of the strip. It says the main row of the overview's
// status (overview.status.rows: the tariff, unless `main` names another type) and how many other rows have
// something to say; a tap opens all of them in a side panel. The rows are the overview's own: written once.
// The overview's thumbnail shows its weather (overview.weather) instead of an icon.
const ROC_NS='__status',ROC_NS_MORE=3,ROC_NS_W=190; // a wide strip shows up to three rows more, 190 px each
// → {rows, main} or null: off, no overview with rows, or a mini / a ghost (pure)
// `any`: without nav.status too — the tile on a phone's overview (rocOvPairHtml)
function rocNsCfg(cAll,any){
  const n=cAll&&cAll.nav&&cAll.nav.status;
  if(!(n||any)||!cAll||cAll._roc_mini||cAll._roc_ghost||!Array.isArray(cAll.rooms))return null;
  const i=cAll.rooms.findIndex(function(r,k){return rocOvRows(rocOvCfg(cAll,k)).length>0;});
  if(i<0)return null;
  const rows=rocOvRows(rocOvCfg(cAll,i)),want=typeof n==='object'&&n.main?String(n.main):'tariff';
  let m=rows.findIndex(function(r){return r.type===want||(r.entity&&String(r.entity)===want);});
  if(m<0)m=0;
  return{room:i,rows:rows,main:m};
}
// the overview's thumbnail as a sky: its weather, unless it has a picture of its own
function rocNsSky(r,hass){
  const o=r&&r.overview;
  return o&&typeof o==='object'&&!o.background?rocOvWxCfg(o,hass):null;
}
function rocNsSkyHtml(r){
  return'<room-weather-window data-nav-sky style="position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;border-radius:0;pointer-events:none;"></room-weather-window>'
    +'<div class="roc-nsky"><span class="roc-navchip" data-nav-skyt></span><span class="roc-navchip"><ha-icon icon="'+escA(r.icon||'mdi:view-dashboard')+'"></ha-icon></span></div>';
}
function rocNsHtml(size,wide){ // wide: two cells of a phone's grid — both lines fit
  const it='<span class="it"><span class="ic"></span><span class="s"><b></b><span></span></span></span>';
  return'<div class="roc-nst'+(wide?' w2':'')+'" data-nav-status role="button" tabindex="0" style="'+escA(size)+'">'+it.repeat(1+ROC_NS_MORE)+'<i class="n"></i></div>';
}
// the panel among the card's sections: same frame, same way to close, full screen on a phone
function rocNsSection(cAll,hass){
  const lang=rocHcLang(hass);
  return{def:{id:ROC_NS,title:rocO2T(lang,'ns'),icon:'mdi:home-heart',columns:1,_status:true},tiles:[]};
}
function rocNsPanelHtml(cAll){const R=rocNsCfg(cAll,true).rows;return rocOvStatusHtml(R,rocOvPics(cAll,R),true).replace('data-ov-st','data-nv-st').replace(/data-ovs=/g,'data-nvs=').replace(/data-ovs-pic=/g,'data-nvs-pic=');} // 8.8.0: with the pictures and the charts
const ROC_NS_CSS=".roc-nst{position:relative;display:flex;align-items:center;gap:12px;box-sizing:border-box;padding:0 14px;min-width:0;border-radius:6px;background:var(--roc-surface-c);color:var(--roc-text-c);cursor:pointer;outline:none;overflow:hidden;container-type:inline-size;-webkit-tap-highlight-color:transparent;}.roc-nst[hidden]{display:none;}.roc-nst:focus-visible{box-shadow:inset 0 0 0 2px var(--primary-color,#03a9f4);}"
  +".roc-nst .it{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:12px;}.roc-nst .it[hidden]{display:none;}.roc-nst .it+.it{border-left:1px solid var(--roc-border-c);padding-left:14px;}.roc-nst .ic{flex:none;display:flex;--mdc-icon-size:26px;}.roc-nst .s{flex:1 1 0;min-width:0;display:flex;flex-direction:column;}.roc-nst b{font-size:16px;line-height:1.3;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.roc-nst .s span{font-size:14px;line-height:1.35;color:var(--roc-text-2-c);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.roc-nst .s span:empty{display:none;}"
  +".roc-nst .n{flex:none;font-style:normal;font-size:15px;font-weight:600;line-height:28px;min-width:28px;padding:0 9px;box-sizing:border-box;text-align:center;border-radius:14px;background:rgba(255,255,255,.12);font-variant-numeric:tabular-nums;}.roc-nst .n:empty{display:none;}.roc-nst .n.bad{background:var(--roc-alert-c);color:#1c0503;}"
  // a cell of the phone's grid: the icon says which tariff, the second line until when
  +"@container (max-width:230px){.roc-nst.w2 .it{gap:7px;}.roc-nst.w2 .ic{--mdc-icon-size:22px;}.roc-nst.w2 b{font-size:13.5px;letter-spacing:-.2px;}.roc-nst.w2 .s span{font-size:12.5px;}.roc-nst.w2 .n{font-size:12px;line-height:20px;min-width:20px;padding:0 5px;border-radius:10px;margin-right:-6px;}}"
  +"@container (max-width:150px){.roc-nst:not(.w2) .ic{position:absolute;left:8px;top:6px;--mdc-icon-size:20px;}.roc-nst:not(.w2) .n{position:absolute;right:6px;top:5px;font-size:12px;line-height:20px;min-width:20px;padding:0 6px;border-radius:10px;}.roc-nst:not(.w2) .s{position:absolute;left:8px;right:6px;bottom:4px;}.roc-nst:not(.w2) b{display:none;}.roc-nst:not(.w2) .s.solo b{display:block;font-size:12px;}.roc-nst:not(.w2) .s span{font-size:12px;color:var(--roc-text-c);}}"
  +".roc-nsky{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;padding:3px 5px;pointer-events:none;font-weight:600;font-size:11px;line-height:1.35;font-variant-numeric:tabular-nums;color:var(--roc-text-c);}.roc-nsky .roc-navchip:last-child{display:flex;padding:2px 4px;--mdc-icon-size:14px;}.roc-nsky ha-icon{color:inherit;}.roc-thumb-ov .roc-nsky ha-icon{--mdc-icon-size:14px;}"
  +"[data-section-panel='"+ROC_NS+"'] .roc-ovs{flex:none!important;overflow:visible!important;}";

// Once a render: the strip may be the one kept from the last room, the panel is always new.
function rocNsWire(card){
  const sr=card.shadowRoot,cAll=card._config,c=rocNsCfg(cAll,card._ovPair),old=card._navStV;card._navStV=null;card._navStEl=null;
  const sky=sr.querySelector('[data-nav-sky]');card._navSky=null;
  if(sky){
    const r=cAll.rooms.find(function(x){return rocNsSky(x,card._hass);}),w=r&&rocNsSky(r,card._hass);
    if(w){card._navSky={id:w.entity,el:sky,t:sr.querySelector('[data-nav-skyt]')};if(!sky._rocW){sky._rocW=1;try{sky.setConfig({entity:w.entity});}catch(_){}}}
  }
  const el=c&&sr.querySelector('[data-nav-status]');if(!el)return;
  card._navStEl=el;card._navStMain=c.main;
  if(!el._rocW){
    el._rocW=1;
    card._addZoneListeners(el,{action:'open-section',section:ROC_NS},c.rows[c.main].hold_action||null,null,null,c.rows[c.main].entity);
    if(window.ResizeObserver){el._rocRo=new ResizeObserver(function(E){const x=Math.round(E[E.length-1].contentRect.width);if(x!==el._rocWd){el._rocWd=x;requestAnimationFrame(function(){if(el.isConnected)rocNsPaint(card);});}});el._rocRo.observe(el);}
    el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}});
  }
  card._navStV=c.rows.map(function(r,i){
    const p=sr.querySelector('[data-nvs="'+i+'"]'),o=old&&old[i]&&old[i].r===r?old[i]:null;
    // a templated name / text keeps its last value over a room switch: the number must not blink
    const v={r:r,el:p,b:p&&p.querySelector('b'),s:p&&p.querySelector('.s span'),ic:p&&p.querySelector('ha-icon,.roc-lens-svg'),tap:r.tap_action!==undefined?r.tap_action:{action:'none'},key:'',tn:rocTmpl(r.name)?(o?o.tn:''):null,tt:rocTmpl(r.text)?(o?o.tt:''):null};
    if(p){
      rocScWire(v);
      card._addZoneListeners(p,v.tap,r.hold_action||null,r.double_tap_action||null,null,r.entity);
      // an action that shows something of the card's own (the heating, the cleaning) takes the panel's place
      p.addEventListener('click',function(){setTimeout(function(){if(card._sectionOpen===ROC_NS&&(card._hp||card._lc||card._xp||card._heat))card._closeSection();},0);});
    }
    return v;
  });
}
function rocNsIds(card){
  const c=card._navStEl&&rocNsCfg(card._config,card._ovPair),out=c?rocOvStatusIds(card,{status:{rows:c.rows}}):[];
  if(c){const h=rocHpHouse(card._hass,card._config);[h.boiler,h.relay].forEach(function(x){if(x&&out.indexOf(x)<0)out.push(x);});}
  if(card._navSky&&out.indexOf(card._navSky.id)<0)out.push(card._navSky.id);
  return out;
}
function rocNsPaint(card){
  const hass=card._hass;if(!hass)return;
  const k=card._navSky;
  if(k){k.el.hass=hass;const s=hass.states[k.id],t=s?rocO2Deg(rocHcLang(hass),rocHcNum(s.attributes&&s.attributes.temperature)):'—';if(k.t&&k.t.textContent!==t)k.t.textContent=t;}
  const V=card._navStV,el=card._navStEl;if(!V||!el)return;
  const X=rocOvStX(card),open=card._sectionOpen===ROC_NS;let first=true;
  V.forEach(function(v){
    const m=v.m=rocOvStModel(card,v,X,false);
    if(v.el){if(v.el.hidden!==!m)v.el.hidden=!m;if(m){v.el.classList.toggle('first',first);first=false;if(open&&(v.c||v.pic))rocScFill(card,v,m,X);else{v.fk='';rocOvStFill(v,m);}}}
  });
  if(open){const C=V.filter(function(v){return v.c&&v.m;});if(C.length){rocScLoad(card,C.map(function(v){return v.r;}),X);rocScTick(card);}} // 8.8.0: charts only while somebody looks
  // the main row; a heater that is called and does not heat goes before it
  const BAD='var(--roc-alert-c)',pair=el.classList.contains('ovp'),off=function(j){return pair&&(card._ovPics||[]).indexOf(j)>=0;}; // 8.7.0: a row with a picture has its own tile
  let i=X.fault&&!pair?V.findIndex(function(v){return v.m&&v.r.type==='heating';}):-1;
  // beside the weather: what needs somebody, else what is going on, in the order of the rows
  if(pair){i=V.findIndex(function(v,j){return v.m&&v.m.active&&v.m.color===BAD&&!off(j);});if(i<0)i=V.findIndex(function(v,j){return v.m&&v.m.active&&!off(j);});}
  if(i<0&&!off(card._navStMain))i=card._navStMain;
  if(!V[i]||!V[i].m)i=V.findIndex(function(v,j){return v.m&&v.m.active&&!off(j);});
  if(i<0)i=V.findIndex(function(v,j){return!!v.m&&!off(j);});
  el.hidden=i<0;if(i<0)return;
  const rest=V.filter(function(v,j){return j!==i&&!off(j)&&v.m&&v.m.active;}),say=function(v){return pair&&v.m.short||v.m;};
  rest.sort(function(a,b){return(b.m.color===BAD)-(a.m.color===BAD)||V.indexOf(a)-V.indexOf(b);}); // what needs somebody first
  // a wide strip has room for more than the number: as many rows as fit, the number for the others
  const fit=Math.max(0,Math.min(ROC_NS_MORE,Math.floor(((el._rocWd||0)-ROC_NS_W-50)/ROC_NS_W))),L=[V[i]].concat(rest.slice(0,fit)),left=rest.slice(fit),bad=left.some(function(v){return v.m.color===BAD;});
  const ic=function(v){return v.r.icon||ROC_ST_ICON[v.r.type];};
  const key=L.map(function(v){return[say(v).title,say(v).text,v.r.color||v.m.color,ic(v)].join('\u0001');}).join('\u0002')+'\u0002'+left.length+bad;
  if(el._rocK===key)return;el._rocK=key;
  el.querySelectorAll('.it').forEach(function(e,j){
    const v=L[j];e.hidden=!v;if(!v)return;
    const h=e.querySelector('.ic');rocHtml(h,rocLensIconHtml('nst'+j,ic(v),'26px'));if(h.firstElementChild)h.firstElementChild.style.color=v.r.color||v.m.color||'var(--roc-text-2-c)';
    e.querySelector('b').textContent=say(v).title||'';e.querySelector('.s span').textContent=say(v).text||'';e.querySelector('.s').classList.toggle('solo',!say(v).text);
  });
  const n=el.querySelector('.n');n.textContent=left.length?'+'+left.length:'';n.classList.toggle('bad',bad);el.classList.toggle('more',left.length>0);
  el.setAttribute('aria-label',L.map(function(v){return[v.m.title,v.m.text].filter(Boolean).join(', ');}).concat(left.length?['+'+left.length]:[]).join('; '));
}
