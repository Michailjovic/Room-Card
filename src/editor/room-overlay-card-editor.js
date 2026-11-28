// ----- The card editor HA shows (7.6.0): a launcher for the Studio ---------------------------------
// Home Assistant's card-editor dialog shows this element (getConfigElement). It opens the Studio
// (room-overlay-card-studio.js, loaded on demand) — or the wizard on a card with nothing in it —
// and offers the two basics that need no Studio: haptic feedback and switching off the legacy
// Edit mode. The Studio edits everything else; its Apply comes back here and goes to HA's dialog
// as config-changed. YAML: HA's own "Show code editor", or YAML in the Studio.
//
// The 6.x tabbed editor ("Classic editor", 367 KB of this file until 7.5) was removed in 7.6.0:
// the Studio's Properties form covers every key it had (V7_PLAN §8).
class RoomOverlayCardEditor extends HTMLElement{
  constructor(){super();this._config=null;this._hass=null;this._editRoomIdx=0;this._editGlobal=false;this._roomIdxInit=false;this._rocPosHandler=null;}
  setConfig(cfg){
    this._config=rocMigrateLayout(cfg);
    // open the Studio on the room the card was showing (the card remembers it per config)
    if(!this._roomIdxInit){this._roomIdxInit=true;this._editRoomIdx=rocEdInitRoom(this._config);}
    this._render();
  }
  set hass(h){this._hass=h;}
  connectedCallback(){this._listen();}
  disconnectedCallback(){if(this._rocPosHandler){window.removeEventListener('roc-pos-update',this._rocPosHandler);this._rocPosHandler=null;}}
  _fire(c){
    this.dispatchEvent(new CustomEvent('config-changed',{bubbles:true,composed:true,detail:{config:Object.assign({type:'custom:room-overlay-card'},c)}}));
  }
  // The legacy Edit mode (test_mode) moves elements on the dashboard card itself; those moves
  // reach HA through this dialog, as they did through the classic editor.
  _listen(){
    if(this._rocPosHandler)return;
    const self=this;
    this._rocPosHandler=function(e){
      if(!self._config||!self._config.test_mode||RoomOverlayCard._rocStudioOpen)return;
      const nc=e.detail&&e.detail.config;
      if(!nc||cfgKey(nc)!==cfgKey(self._config))return; // another card in Edit mode
      delete nc._roc_preview;
      self._config=nc;self._fire(nc);
    };
    window.addEventListener('roc-pos-update',this._rocPosHandler);
  }
  _render(){
    const c=this._config;if(!c)return;
    const self=this,e=function(s){return escA(String(s==null?'':s));};
    const rooms=Array.isArray(c.rooms)?c.rooms:[];
    const pages=rooms.filter(function(r){return r&&(r.overview||r.floorplan);});
    const nRooms=rooms.length-pages.length,nOv=rooms.filter(function(r){return r&&r.overview;}).length,nFp=rooms.filter(function(r){return r&&r.floorplan&&!r.overview;}).length;
    const nSec=Array.isArray(c.sections)?c.sections.length:0;
    const empty=!rooms.length&&rocIsStubImg(c.base_image)&&!c.base_camera&&!['zones','icons','labels','badges','gauges','blinds','elements','overlays','vacuum_widgets'].some(function(k){return Array.isArray(c[k])&&c[k].length;});
    const sum=empty?'A new card — nothing configured yet.':[rooms.length?nRooms+' room'+(nRooms===1?'':'s'):'one room (no rooms list)',nOv?'overview page':'',nFp?nFp+' floor plan page'+(nFp===1?'':'s'):'',nSec?nSec+' section'+(nSec===1?'':'s'):''].filter(Boolean).join(' · ');
    const btn=function(id,icon,label,primary){return'<button id="'+id+'" type="button" style="padding:'+(primary?'10px 18px':'8px 14px')+';border-radius:8px;border:'+(primary?'none':'1px solid var(--primary-color)')+';background:'+(primary?'var(--primary-color)':'none')+';color:'+(primary?'var(--text-primary-color,#fff)':'var(--primary-color)')+';cursor:pointer;font-size:'+(primary?'14px':'13px')+';font-weight:600;display:inline-flex;align-items:center;gap:8px;"><ha-icon icon="'+icon+'" style="--mdc-icon-size:'+(primary?'20px':'18px')+';"></ha-icon>'+label+'</button>';};
    this.innerHTML='<div class="roc-ed roc-launch" style="padding:8px;">'
      +'<div style="display:flex;align-items:baseline;gap:8px;padding:0 4px 10px;"><span style="font-weight:600;font-size:13px;">Room Overlay Card</span><span style="font-size:11px;color:var(--secondary-text-color);">v'+e(ROC_VERSION)+'</span></div>'
      +'<div style="margin:0 4px 12px;padding:16px;border:1px solid var(--divider-color);border-radius:12px;background:var(--secondary-background-color,rgba(127,127,127,.08));">'
        +'<div style="font-size:15px;font-weight:600;margin-bottom:6px;">Room Card Studio</div>'
        +'<div style="font-size:13px;line-height:1.5;color:var(--secondary-text-color);margin-bottom:12px;">This card is edited in the Studio: the card on a large canvas, drag and drop, a form for every setting, undo, the overview and floor plan pages. Changes come back here and are saved with the dashboard as usual.</div>'
        +'<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">'
          +(empty?btn('roc-wizard','mdi:auto-fix','Start with the wizard',true)+btn('roc-studio','mdi:fullscreen','Open Studio',false)
                 :btn('roc-studio','mdi:fullscreen','Open Studio',true)+btn('roc-wizard','mdi:auto-fix','Wizard',false))
        +'</div>'
        +'<div id="roc-studio-msg" style="font-size:12px;color:var(--error-color);margin-top:8px;"></div>'
        +'<div data-roc-summary style="font-size:12px;color:var(--secondary-text-color);margin-top:10px;">'+e(sum)+'</div>'
      +'</div>'
      +'<div style="margin:0 4px 4px;display:flex;flex-direction:column;gap:8px;">'
        +'<label title="Vibrates on tap/hold actions, and on the moment a hold registers (mobile browsers that support it)." style="display:inline-flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input id="roc-l-haptic" type="checkbox"'+(c.haptic!==false?' checked':'')+' style="width:16px;height:16px;cursor:pointer;"><ha-icon icon="mdi:vibrate" style="--mdc-icon-size:16px;"></ha-icon>Haptic feedback</label>'
        +(c.test_mode?'<label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input id="roc-l-tm" type="checkbox" checked style="width:16px;height:16px;cursor:pointer;">Edit mode (legacy, saved in the card — switch it off)</label>':'')
        +'<div style="font-size:12px;color:var(--secondary-text-color);line-height:1.5;"><ha-icon icon="mdi:code-braces" style="--mdc-icon-size:15px;vertical-align:-3px;"></ha-icon> YAML: <b>Show code editor</b> in this dialog — or <b>YAML</b> in the Studio.</div>'
      +'</div>'
      +'</div>';
    const open=function(wiz){
      const m=self.querySelector('#roc-studio-msg');if(m)m.textContent='';
      const b=self.querySelector(wiz?'#roc-wizard':'#roc-studio');if(b)b.disabled=true;
      rocOpenStudio(Object.assign({from:'editor',editor:self,hass:self._hass},wiz?{wizard:true}:{}))
        .catch(function(err){const mm=self.querySelector('#roc-studio-msg');if(mm)mm.textContent=(err&&err.message)||String(err);})
        .then(function(){if(b)b.disabled=false;});
    };
    const sb=this.querySelector('#roc-studio');if(sb)sb.addEventListener('click',function(){open(false);});
    const wb=this.querySelector('#roc-wizard');if(wb)wb.addEventListener('click',function(){open(true);});
    const hp=this.querySelector('#roc-l-haptic');
    if(hp)hp.addEventListener('change',function(){const nc=Object.assign({},self._config);if(hp.checked)delete nc.haptic;else nc.haptic=false;self._config=nc;self._fire(nc);});
    const tm=this.querySelector('#roc-l-tm');
    if(tm)tm.addEventListener('change',function(){const nc=Object.assign({},self._config);if(!tm.checked)delete nc.test_mode;self._config=nc;self._fire(nc);self._render();});
  }
}
// The room the card last showed (ROC_ROOM_MEM), else the url_sync hash; 0 without rooms.
function rocEdInitRoom(cfg){
  try{
    if(!cfg||!Array.isArray(cfg.rooms)||!cfg.rooms.length)return 0;
    const clamp=function(ri){return Math.max(0,Math.min(ri,cfg.rooms.length-1));};
    const mem=ROC_ROOM_MEM.get(cfgKey(cfg));
    if(mem!=null){const ri=roomMatch(cfg,mem);if(ri>=0)return clamp(ri);}
    const u=cfg.url_sync;
    if(!u||typeof location==='undefined')return 0;
    const key=(typeof u==='string'&&u.trim())?u.trim():'room';
    let val=null;
    String(location.hash||'').replace(/^#/,'').split('&').forEach(function(p){const eq=p.indexOf('=');if(eq>0&&decodeURIComponent(p.slice(0,eq))===key)val=decodeURIComponent(p.slice(eq+1));});
    if(val===null)return 0;
    const ri=roomMatch(cfg,val);
    return ri>=0?clamp(ri):0;
  }catch(_){return 0;}
}

customElements.define('room-overlay-card-editor',RoomOverlayCardEditor);
customElements.get('room-overlay-card').getConfigElement=function(){return document.createElement('room-overlay-card-editor');};
