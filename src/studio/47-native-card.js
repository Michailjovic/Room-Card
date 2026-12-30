// ---- Embedded cards in their own editors (8.0.0) -------------------------------------------
// Every Lovelace card Room Card holds — an embedded card's `card`, a section's `content` / `card`,
// the room strip's and the rooms' card strips, the overview's side and header cards, the cards a
// stack holds, and the content of a browser_mod popup in any action (also inside `condition` /
// `then` / `else`, `perform-action: browser_mod.popup` and `fire-dom-event` browser_mod) — is
// listed under its field and opens in the card's OWN visual editor, the one Home Assistant shows
// for it on a dashboard, in a dialog above the studio with a live preview. A field with no card
// yet offers Home Assistant's card picker (with its search and the community cards).
//
// Why this does not repeat the v6.15.x failure (HA Lit elements inside our form):
//  · the editor lives in its own dialog, not in the studio's form: nothing of ours re-renders
//    under it while it is open, and nothing is committed before Apply (one change, one undo step);
//  · it is mounted in <home-assistant>'s shadow root. Current HA components (the entity picker,
//    the card picker) take states, registries and translations from Lit context that
//    <home-assistant> provides; under document.body, where the studio lives, they get no context
//    and render nothing (live spike, 2026-12-13). The dialog is modal, so it still stacks above
//    the studio in the top layer, and the studio's keyboard shortcuts never see its keys.
//  · editors get `lovelace` = the dashboard's CONFIG (LovelaceConfig, what HA's own element
//    editor passes): the card picker inside a stack editor reads its views and throws otherwise.
// The card class says how it is edited: getConfigElement() → its editor element
// (config-changed, then setConfig back, as HA's hui-card-element-editor does); getConfigForm() →
// a schema for <ha-form> (value-changed); neither → YAML in the dialog. The card picker
// (hui-card-picker) is not loaded until a stack editor is: loading one makes it available.
const RS_NC_LISTS=['companion','ovSideCard','ovHeaderItem'];   // lists whose items hold a card
const RS_NC_ADD=['companion','ovSideCard'];                     // …that the YAML field lets you add to
const RS_NC_WRAP=['media','height','width'];                    // our keys on an item that IS the card
const RS_NC_DEPTH=6;
// browser_mod popup sizes (its service's initial_style options); the card sends them as `size`
const RS_NC_SIZES=['normal','classic','wide','fullscreen'],RS_NC_OWN=['normal','wide','fullscreen']; // …and of our own popup (8.25.0)
function rsNcTag(type){type=String(type||'');return type.indexOf('custom:')===0?type.slice(7):'hui-'+type+'-card';}
function rsNcShort(type){return String(type||'').replace(/^custom:/,'');}
function rsNcIsCard(v){return rsIsObj(v)&&typeof v.type==='string'&&!!v.type.trim();}
// 'yes' the class has an editor, 'no' it is loaded and has none, 'maybe' not loaded yet
function rsNcCan(type){
  const c=customElements.get(rsNcTag(type));
  if(!c)return'maybe';
  return(typeof c.getConfigElement==='function'||typeof c.getConfigForm==='function')?'yes':'no';
}
// what tells two cards of one type apart in the list
function rsNcName(c){
  const v=c.name!=null?c.name:(c.title!=null?c.title:(typeof c.entity==='string'?c.entity:(c.heading!=null?c.heading:'')));
  return typeof v==='string'||typeof v==='number'?String(v):'';
}
// ---- where the cards are ------------------------------------------------------------------------
// slot: {cfg, path (inside the field's value), depth, n (1-based index in its list), own (our keys
// kept beside a card that is a list item itself), branch ('then' / 'else')}
function rsNcWalkCard(card,path,depth,out,n,own,branch){
  if(!rsNcIsCard(card)||depth>RS_NC_DEPTH)return;
  out.push({cfg:card,path:path,depth:depth,n:n,own:own||null,branch:branch||null});
  if(Array.isArray(card.cards))card.cards.forEach(function(c,i){rsNcWalkCard(c,path.concat(['cards',i]),depth+1,out,i+1,null,null);});
  if(rsNcIsCard(card.card))rsNcWalkCard(card.card,path.concat(['card']),depth+1,out,null,null,null); // conditional & co.
}
// a popup's content inside one action: [content, its path in the action] or null
function rsNcPopup(a){
  if(!rsIsObj(a))return null;
  if(a.action==='popup'||a.action==='browser-mod-popup')return[a.content,['content']];
  const svc=a.perform_action!==undefined?a.perform_action:a.service;
  if((a.action==='perform-action'||a.action==='call-service')&&svc==='browser_mod.popup'){
    const k=a.data!==undefined?'data':(a.service_data!==undefined?'service_data':'data');
    return rsIsObj(a[k])?[a[k].content,[k,'content']]:null;
  }
  if(a.action==='fire-dom-event'&&rsIsObj(a.browser_mod)){
    const b=a.browser_mod;
    if((b.service==='browser_mod.popup'||b.service==='popup')&&rsIsObj(b.data))return[b.data.content,['browser_mod','data','content']];
  }
  return null;
}
function rsNcWalkAction(a,path,out,branch,depth){
  depth=depth||0;
  if(!rsIsObj(a)||depth>RS_NC_DEPTH)return;
  if('condition'in a){
    rsNcWalkAction(a.then,path.concat(['then']),out,'then',depth+1);
    rsNcWalkAction(a.else,path.concat(['else']),out,'else',depth+1);
    return;
  }
  const p=rsNcPopup(a);
  if(p)rsNcWalkCard(p[0],path.concat(p[1]),0,out,null,null,branch);
}
// the cards a field's value holds, for a key of type t
function rsNcSlots(t,value){
  const out=[];
  const alts=rsAlts(String(t).replace(/^prof:/,''));
  if(alts.indexOf('card')>=0)rsNcWalkCard(value,[],0,out,null,null,null);
  if(alts.indexOf('action')>=0)rsNcWalkAction(value,[],out,null);
  const ln=rsNcList(t);
  if(ln&&Array.isArray(value))value.forEach(function(it,i){
    if(rsIsObj(it)&&rsNcIsCard(it.card))rsNcWalkCard(it.card,[i,'card'],0,out,i+1,null,null);
    else if(rsNcIsCard(it)&&it.card===undefined){
      const own={},card={};Object.keys(it).forEach(function(k){if(RS_NC_WRAP.indexOf(k)>=0)own[k]=it[k];else card[k]=it[k];});
      rsNcWalkCard(card,[i],0,out,i+1,Object.keys(own).length?own:null,null);
    }
  });
  return out;
}
function rsNcList(t){
  const alts=rsAlts(String(t).replace(/^prof:/,''));
  return(alts.find(function(a){return a.indexOf('list:')===0&&RS_NC_LISTS.indexOf(a.slice(5))>=0;})||'').slice(5);
}
// a copy of root with only `path` replaced (every other key, and the key order, stay)
function rsNcSet(root,path,val){
  if(!path.length)return val;
  const k=path[0];
  const c=Array.isArray(root)?root.slice():Object.assign({},root);
  c[k]=rsNcSet(root==null?undefined:root[k],path.slice(1),val);
  return c;
}
// `type` first, as people write cards (some editors hand the config back in another key order)
function rsNcTypeFirst(c){if(!rsIsObj(c)||Object.keys(c)[0]==='type'||c.type===undefined)return c;const o={type:c.type};Object.keys(c).forEach(function(k){if(k!=='type')o[k]=c[k];});return o;}
function rsNcPut(root,s,n){return rsNcSet(root,s.path,s.own?Object.assign({},n,s.own):n);}

// ---- the list under a field ---------------------------------------------------------------------
// o: {add: function(newCard) — a "+" row that opens the card picker, addLabel}
function rsNcBox(ctx,slots,root,onChange,o){
  o=o||{};
  if(!slots.length&&!o.add)return null;
  const box=rsEl('div',{class:'pf-nc'});
  if(slots.length)box.appendChild(rsEl('div',{class:'pf-nc-h'},[rsIcon('mdi:card-bulleted-settings-outline'),rsEl('span',{text:ctx.t('nc_cards')})]));
  slots.forEach(function(s){
    const can=rsNcCan(s.cfg.type),nm=rsNcName(s.cfg);
    const kids=[];
    if(s.branch)kids.push(rsEl('span',{class:'br',text:ctx.t(s.branch==='then'?'nc_then':'nc_else')}));
    kids.push(rsEl('span',{class:'ty',text:rsNcShort(s.cfg.type)}));
    if(nm)kids.push(rsEl('span',{class:'nm',text:nm}));
    if(s.n!=null)kids.push(rsEl('span',{class:'ix',text:'#'+s.n}));
    const pad='padding-left:'+(6+s.depth*16)+'px';
    if(can==='no')kids.push(rsEl('span',{class:'no',text:ctx.t('nc_no')}));
    box.appendChild(rsEl('button',{type:'button',class:'pf-nc-row'+(can==='no'?' off':''),'data-act':'native-card','data-nc-type':s.cfg.type,
      title:ctx.t(can==='no'?'nc_no_hint':'nc_edit_hint'),style:pad,onclick:function(){
        rsNcOpen(ctx,s.cfg,function(n){onChange(rsNcPut(root,s,n));ctx.rerender();});
      }},kids));
  });
  if(o.add)box.appendChild(rsEl('button',{type:'button',class:'pf-nc-add','data-act':'native-card-add',onclick:function(){
    rsNcOpen(ctx,null,function(n){o.add(n);ctx.rerender();});
  }},[rsIcon('mdi:plus'),rsEl('span',{text:o.addLabel||ctx.t('nc_add')})]));
  return box;
}
// the box for a schema field (rsKeyField's YAML branch): its cards, and "+" where one fits
function rsNcField(ctx,t,value,onChange){
  const alts=rsAlts(String(t).replace(/^prof:/,''));
  const ln=rsNcList(t);
  let add=null,addLabel=null;
  if(alts.indexOf('card')>=0&&value===undefined){add=function(n){onChange(n);};addLabel=ctx.t('nc_choose');}
  else if(ln&&RS_NC_ADD.indexOf(ln)>=0&&(value===undefined||Array.isArray(value))){
    add=function(n){onChange((Array.isArray(value)?value:[]).concat([{card:n}]));};
  }
  return rsNcBox(ctx,rsNcSlots(t,value),value,onChange,{add:add,addLabel:addLabel});
}

// ---- Home Assistant's context for the studio (8.0.0) --------------------------------------------
// The studio is a <dialog> on document.body, outside <home-assistant>. Current HA components
// (the button card, the entity picker…) ask for states, translations and formatters with Lit's
// `context-request` event, which only <home-assistant> answers — on the studio's canvas they
// rendered nothing (8 button cards blank in the author's cockpit, "formatEntityName" errors).
// The bridge passes each request on to <home-assistant>, with the same callback and consumer, so
// subscriptions keep updating. Nothing else of the studio moves into HA's tree.
function rsCtxBridge(dlg){
  dlg.addEventListener('context-request',function(e){
    if(e.__rocBridged)return;
    const ha=document.querySelector('home-assistant');
    if(!ha||!ha.shadowRoot)return;
    let b=ha.shadowRoot.querySelector('[data-roc-ctx-bridge]');
    if(!b){b=document.createElement('span');b.setAttribute('data-roc-ctx-bridge','');b.hidden=true;ha.shadowRoot.appendChild(b);}
    e.stopPropagation();
    const ne=new Event('context-request',{bubbles:true,composed:true});
    ne.context=e.context;ne.callback=e.callback;ne.subscribe=e.subscribe;
    ne.contextTarget=e.contextTarget||(e.composedPath&&e.composedPath()[0])||e.target;ne.__rocBridged=true;
    b.dispatchEvent(ne);
  });
}

// ---- loading -------------------------------------------------------------------------------------
function rsNcWait(tag,ms){
  return Promise.race([customElements.whenDefined(tag).then(function(){return customElements.get(tag);}),
    new Promise(function(r){setTimeout(function(){r(customElements.get(tag)||null);},ms);})]);
}
// the class of a card type; a built-in card is lazy-loaded by asking HA's helpers for one
function rsNcLoad(type){
  const tag=rsNcTag(type);
  const c=customElements.get(tag);
  if(c)return Promise.resolve(c);
  if(String(type).indexOf('custom:')===0)return rsNcWait(tag,3000);
  const lh=window.loadCardHelpers;
  return(typeof lh==='function'?Promise.resolve(lh()).then(function(h){try{h.createCardElement({type:type});}catch(_){}}).catch(function(){}):Promise.resolve())
    .then(function(){return rsNcWait(tag,5000);});
}
// HA's card picker: defined once a stack card's editor has been loaded
function rsNcLoadPicker(){
  if(customElements.get('hui-card-picker'))return Promise.resolve(true);
  return rsNcLoad('vertical-stack').then(function(cls){
    if(!cls||typeof cls.getConfigElement!=='function')return false;
    return Promise.resolve(cls.getConfigElement()).then(function(){return rsNcWait('hui-card-picker',5000);}).then(function(c){return!!c;});
  }).catch(function(){return false;});
}
// the dashboard's config (LovelaceConfig) — what HA hands its card editors as `lovelace`
function rsNcLovelace(){
  try{const r=rsDeepFind(document.body,function(n){return n.tagName==='HUI-ROOT'&&n.lovelace;});return r&&r.lovelace?(r.lovelace.config||null):null;}catch(_){return null;}
}
const RS_NC_CSS=`
:host{all:initial;}
dialog{padding:0;border:none;border-radius:16px;width:min(1120px,96vw);max-width:96vw;height:min(880px,92vh);max-height:92vh;
  background:var(--card-background-color,var(--ha-card-background,#1c1c1c));color:var(--primary-text-color,#e1e1e1);
  box-shadow:0 14px 44px rgba(0,0,0,.55);font-family:var(--ha-font-family-body,Roboto,'Noto Sans',sans-serif);overflow:hidden;}
dialog[open]{display:flex;flex-direction:column;}
dialog::backdrop{background:rgba(0,0,0,.55);}
header{display:flex;align-items:center;gap:10px;padding:12px 14px 12px 18px;border-bottom:1px solid var(--divider-color,rgba(255,255,255,.12));}
header ha-icon{color:var(--primary-color,#03a9f4);--mdc-icon-size:22px;}
header .t{font-size:16px;font-weight:500;}
header .ty{font-family:monospace;font-size:12px;opacity:.65;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
main{flex:1;min-height:0;display:flex;}
.ed{flex:1 1 62%;min-width:0;overflow:auto;padding:16px 18px;}
.pvw{flex:0 0 36%;min-width:0;overflow:auto;padding:14px 16px;border-left:1px solid var(--divider-color,rgba(255,255,255,.12));
  background:var(--primary-background-color,#111);}
.pvb.fill{height:clamp(240px,45vh,440px);}
.pvw .lbl{font-size:11px;text-transform:uppercase;letter-spacing:.06em;opacity:.6;margin-bottom:10px;}
.note{padding:20px 4px;opacity:.85;line-height:1.5;font-size:14px;}
.note.err{color:var(--error-color,#db4437);opacity:1;}
textarea{box-sizing:border-box;width:100%;min-height:60vh;resize:vertical;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  color:inherit;background:var(--secondary-background-color,rgba(127,127,127,.08));border:1px solid var(--divider-color,rgba(255,255,255,.2));
  border-radius:10px;padding:10px 12px;tab-size:2;}
.yerr{min-height:18px;font-size:12px;color:var(--error-color,#db4437);margin-top:6px;}
footer{display:flex;align-items:center;gap:10px;padding:12px 18px;border-top:1px solid var(--divider-color,rgba(255,255,255,.12));}
footer .msg{flex:1;font-size:12px;opacity:.75;}
footer .msg.dirty{opacity:1;color:var(--warning-color,#ffa600);}
button{font:inherit;font-size:14px;border-radius:10px;padding:8px 18px;cursor:pointer;color:inherit;
  border:1px solid var(--divider-color,rgba(255,255,255,.2));background:transparent;}
button.primary{background:var(--primary-color,#03a9f4);border-color:transparent;color:var(--text-primary-color,#fff);}
button.mode{padding:6px 12px;font-size:13px;}
button:disabled{opacity:.45;cursor:default;}
@media (max-width:820px){main{flex-direction:column;}.pvw{flex:0 0 auto;max-height:38%;border-left:none;border-top:1px solid var(--divider-color,rgba(255,255,255,.12));}}
`;
// ---- the dialog ----------------------------------------------------------------------------------
// cfg: the card to edit, or null — then Home Assistant's card picker comes first (a new card).
// Apply calls onSave(newCfg) once, only when there is something to write.
function rsNcOpen(ctx,cfg,onSave){
  const t=function(k,v){return ctx.t(k,v);};
  const Y=ctx.I&&ctx.I.yaml;
  const ha=document.querySelector('home-assistant');
  const getHass=function(){return(ha&&ha.hass)||ctx.hass;};
  const isNew=!rsNcIsCard(cfg);
  const orig=isNew?'':rsJ(cfg);
  let cur=isNew?null:JSON.parse(orig),closed=false,ed=null,form=null,pcard=null,lastHass=null,pvT=null,yT=null,mode='visual',gen=0,noVis=null;
  const timers=[];

  const host=rsEl('div',{'data-roc-native-card':''});
  const sr=host.attachShadow({mode:'open'});
  sr.appendChild(rsEl('style',{text:RS_NC_CSS}));
  const body=rsEl('div',{class:'ed'},[rsEl('div',{class:'note',text:t('nc_loading')})]);
  const pv=rsEl('div',{class:'pvb'});
  const tyEl=rsEl('span',{class:'ty',text:isNew?t('nc_new'):String(cfg.type)});
  const msg=rsEl('div',{class:'msg',text:t('nc_same')});
  const modeBtn=rsEl('button',{type:'button',class:'mode','data-act':'nc-mode',disabled:isNew,text:t('nc_yaml'),onclick:function(){setMode(mode==='yaml'?'visual':'yaml');}});
  const apply=rsEl('button',{type:'button',class:'primary','data-act':'nc-apply',disabled:true,text:t('nc_apply'),onclick:function(){
    if(!rsNcIsCard(cur)||apply.disabled)return;
    if(rsJ(cur)!==orig)onSave(rsNcTypeFirst(JSON.parse(rsJ(cur))));
    close();
  }});
  const dlg=rsEl('dialog',{'aria-label':t('nc_title')},[
    rsEl('header',null,[rsIcon('mdi:card-bulleted-settings-outline'),rsEl('span',{class:'t',text:t('nc_title')}),tyEl,modeBtn]),
    rsEl('main',null,[body,rsEl('div',{class:'pvw'},[rsEl('div',{class:'lbl',text:t('nc_preview')}),pv])]),
    rsEl('footer',null,[msg,rsEl('button',{type:'button','data-act':'nc-cancel',text:t('nc_cancel'),onclick:function(){close();}}),apply]),
  ]);
  sr.appendChild(dlg);
  // Escape also closes a picker's popup inside the editor: never drop unapplied changes on it
  dlg.addEventListener('cancel',function(e){e.preventDefault();if(!dirty())close();});
  dlg.addEventListener('close',function(){close();});
  (ha&&ha.shadowRoot?ha.shadowRoot:document.body).appendChild(host);
  if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');

  function dirty(){return cur!=null&&rsJ(cur)!==orig;}
  function close(){
    if(closed)return;closed=true;
    timers.forEach(clearInterval);clearTimeout(pvT);clearTimeout(yT);
    try{if(dlg.open)dlg.close();}catch(_){}
    host.remove();
  }
  function note(text,err){body.innerHTML='';body.appendChild(rsEl('div',{class:'note'+(err?' err':''),text:text}));}
  function drawPreview(){
    clearTimeout(pvT);
    if(!rsNcIsCard(cur)){pv.innerHTML='';pcard=null;return;}
    pvT=setTimeout(function(){
      const lh=window.loadCardHelpers;if(typeof lh!=='function'||closed)return;
      Promise.resolve(lh()).then(function(h){
        if(closed||!rsNcIsCard(cur))return;
        let el=null;try{el=h.createCardElement(JSON.parse(rsJ(cur)));}catch(e){return;}
        el.hass=getHass();el.style.display='block';
        pv.classList.remove('fill');pv.innerHTML='';pv.appendChild(el);pcard=el;
        // a card that fills its parent (an embedded card sized by its box, e.g. a weather window)
        // is 0 px tall in a free column: give it a box of its own
        setTimeout(function(){if(pcard===el&&!closed&&el.getBoundingClientRect().height<24){pv.classList.add('fill');el.style.height='100%';}},600);
      }).catch(function(){});
    },300);
  }
  function changed(n){
    cur=n;
    const d=dirty();
    apply.disabled=!(d&&rsNcIsCard(cur));
    msg.textContent=t(d?(isNew?'nc_new_ready':'nc_changed'):'nc_same');msg.className='msg'+(d?' dirty':'');
    tyEl.textContent=rsNcIsCard(cur)?String(cur.type):t('nc_new');
    modeBtn.disabled=!rsNcIsCard(cur)||cur.type===noVis;
    drawPreview();
  }
  // keep the editor's hass current, as HA does (a property set only when HA sends a new object)
  timers.push(setInterval(function(){
    const h=getHass();if(!h||h===lastHass)return;lastHass=h;
    [ed,form,pcard].forEach(function(x){if(x)try{x.hass=h;}catch(_){}});
  },1000));

  // YAML in the dialog: our own textarea (no HA YAML editor — the v6.15.x lesson); a valid card
  // with a type is taken at once, the visual editor is rebuilt from it when switching back
  function showYaml(text){
    mode='yaml';modeBtn.textContent=t('nc_visual');ed=null;form=null;
    const ta=rsEl('textarea',{spellcheck:'false','data-nc':'yaml'});
    ta.value=text!=null?text:(cur?Y.s(cur):'');
    const err=rsEl('div',{class:'yerr'});
    ta.addEventListener('input',function(){
      clearTimeout(yT);
      yT=setTimeout(function(){
        const r=Y.pe(ta.value);
        if(r.err){err.textContent=t('nc_yaml_err',{e:r.err});apply.disabled=true;return;}
        if(!rsNcIsCard(r.val)){err.textContent=t('nc_yaml_type');apply.disabled=true;return;}
        err.textContent='';changed(r.val);
      },250);
    });
    body.innerHTML='';body.appendChild(ta);body.appendChild(err);
  }
  function setMode(m){
    if(m==='yaml')showYaml();
    else{if(!rsNcIsCard(cur))return;mode='visual';modeBtn.textContent=t('nc_yaml');mountEditor();}
  }
  function mountEditor(){
    const my=++gen;ed=null;form=null;
    note(t('nc_loading'));
    const type=String(cur.type);
    rsNcLoad(type).then(function(cls){
      if(closed||my!==gen)return;
      if(!cls){yamlOnly(t('nc_missing',{type:rsNcShort(type)}),true);return;}
      if(typeof cls.getConfigElement==='function'){
        return Promise.resolve(cls.getConfigElement()).then(function(el){
          if(closed||my!==gen)return;
          if(!el){yamlOnly(t('nc_none',{type:rsNcShort(type)}));return;}
          lastHass=getHass();el.hass=lastHass;
          const ll=rsNcLovelace();if(ll)try{el.lovelace=ll;}catch(_){}
          try{el.setConfig(JSON.parse(rsJ(cur)));}catch(e){showYaml();note2(t('nc_bad',{e:(e&&e.message)||String(e)}),true);return;}
          ed=el;
          el.addEventListener('config-changed',function(e){
            e.stopPropagation();
            if(ed!==el)return;
            const c=e.detail&&e.detail.config;if(!rsIsObj(c))return;
            if(rsJ(c)===rsJ(cur))return; // the same config again (an editor echoing setConfig): no loop
            changed(JSON.parse(rsJ(c)));
            // the editor gets its new config back, as HA's own element editor does
            Promise.resolve().then(function(){if(ed===el&&!closed)try{el.setConfig(JSON.parse(rsJ(cur)));}catch(_){}});
          });
          body.innerHTML='';body.appendChild(el);
        });
      }
      if(typeof cls.getConfigForm==='function'&&customElements.get('ha-form')){
        return Promise.resolve(cls.getConfigForm()).then(function(fc){
          if(closed||my!==gen)return;
          if(!fc||!Array.isArray(fc.schema)){yamlOnly(t('nc_none',{type:rsNcShort(type)}));return;}
          if(typeof fc.assertConfig==='function')try{fc.assertConfig(cur);}catch(e){showYaml();note2(t('nc_bad',{e:(e&&e.message)||String(e)}),true);return;}
          const h=getHass();lastHass=h;
          const f=document.createElement('ha-form');
          f.hass=h;f.schema=fc.schema;f.data=cur;
          f.computeLabel=fc.computeLabel||function(s){const l=h&&h.localize&&h.localize('ui.panel.lovelace.editor.card.generic.'+s.name);return l||s.name;};
          if(fc.computeHelper)f.computeHelper=fc.computeHelper;
          f.addEventListener('value-changed',function(e){
            e.stopPropagation();
            const v=e.detail&&e.detail.value;if(!rsIsObj(v)||rsJ(v)===rsJ(cur))return;
            changed(JSON.parse(rsJ(v)));f.data=cur;
          });
          form=f;
          body.innerHTML='';body.appendChild(f);
        });
      }
      yamlOnly(t('nc_none',{type:rsNcShort(type)}));
    }).catch(function(e){if(!closed&&my===gen){showYaml();note2(t('nc_bad',{e:(e&&e.message)||String(e)}),true);}});
  }
  // a line above the YAML box (why the visual editor is not shown)
  function yamlOnly(text,err){noVis=String(cur.type);showYaml();note2(text,err);modeBtn.disabled=true;}
  function note2(text,err){body.insertBefore(rsEl('div',{class:'note'+(err?' err':''),text:text}),body.firstChild);}
  // a new card: Home Assistant's card picker first; "Manual" → YAML
  function pick(){
    note(t('nc_loading'));
    rsNcLoadPicker().then(function(ok){
      if(closed)return;
      if(!ok){showYaml('type: ');note2(t('nc_nopicker'));return;}
      const p=document.createElement('hui-card-picker');
      lastHass=getHass();p.hass=lastHass;
      const ll=rsNcLovelace();if(ll)try{p.lovelace=ll;}catch(_){}
      p.addEventListener('config-changed',function(e){
        e.stopPropagation();
        const c=e.detail&&e.detail.config;
        if(rsNcIsCard(c)){changed(JSON.parse(rsJ(c)));mode='visual';modeBtn.textContent=t('nc_yaml');mountEditor();}
        else{showYaml('type: ');} // Manual
      });
      form=p;
      body.innerHTML='';body.appendChild(p);
    });
  }
  if(isNew)pick();else{drawPreview();mountEditor();}
  return{close:close,dialog:dlg};
}
