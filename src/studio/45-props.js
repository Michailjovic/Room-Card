// ---- Properties panel (Phase 4a, v6.44.0, V7_PLAN §5.7) -------------------------------------
// The studio's own forms for the selected element (or the room), generated from the schema
// registry: every key the schema lists for that element type gets a field of the right kind.
// Our own small components only — no HA Lit elements inside the studio (the v6.15.x lesson):
// entity picker (name / area / domain search, live state), icon picker (Home Assistant's own MDI
// list), colour, length, action builder, and YAML for the structured keys.
// KEEP rule (D4): a change rewrites only its own key; keys the form does not show (or the schema
// does not know) stay byte for byte.
const RS_SCHEMA_OF={zone:'zone',icon:'icon',label:'label',gauge:'gauge',glow:'glow',blind:'blind',element:'element',
  vacuum_widget:'vacuumWidget',badge:'badge',overlay:'overlay',group:'group'};
const RS_POS_KEYS=['top','left','bottom','right','width','height','size','z_index'];
const RS_ACT_KEYS=['tap_action','double_tap_action','hold_action','hold_delay'];
const RS_VIS_KEYS=['group','visible','visible_conditions','visible_template','fade','slide','nav_mini','section','tile'];
const RS_PROF_KEYS=['portrait','landscape','mobile','tablet','desktop','ultrawide'];
// Entity domains listed first in the picker (any entity can still be chosen).
const RS_DOMAINS={blind:['cover'],glow:['light'],gauge:['sensor','number','input_number','cover','light','climate'],
  label:['sensor','binary_sensor','climate','weather','input_number'],icon:['light','switch','binary_sensor','cover','fan','lock','media_player','climate'],
  zone:['light','switch','cover','scene','script'],vacuum_widget:['vacuum']};
const RS_ACT_FALLBACK=[['','— not set —'],['custom','Custom (YAML)']];
function rsActTypes(ctx){
  const l=((ctx.I&&Array.isArray(ctx.I.actTypes)&&ctx.I.actTypes.length)?ctx.I.actTypes:RS_ACT_FALLBACK).slice();
  const ins=function(x){if(l.some(function(y){return y[0]===x[0];}))return;const i=l.findIndex(function(y){return y[0]==='none'||y[0]==='custom';});l.splice(i<0?l.length:i,0,x);};
  ins(['popup','Popup']); // 8.25.0
  ins(['browser-mod-popup','Popup (browser_mod)']); // 8.0.0: the card has always run it
  ins(['when',ctx.t('act_when')]); // 8.20.0: condition / then / else
  return l;
}

// the keys that make a section a panel for one part of the home (8.10.0 – 8.16.0)
const RS_SEC_PANELS=['appliances','water','air','cleaning','weather','computer','arrivals','charger'];
function rsSecKeys(sec){
  const has=function(k){return sec[k]!==undefined&&sec[k]!==null;},pan=RS_SEC_PANELS.filter(has),til=['tiles','source','domain'],crd=['card','wide'];
  return pan.length?pan:til.some(has)?til:has('card')?crd:RS_SEC_PANELS.concat(til,crd);
}
function rsLabel(k){const s=String(k).replace(/_/g,' ');return s.charAt(0).toUpperCase()+s.slice(1);}
// 7.7.0: a field's label and its one-line hint, in the studio's language ('schema.key' first, then
// the key; 'Label|hint'). A key without an entry keeps its name, written as words.
function rsFieldText(ctx,key,schema){
  const lang=ctx.lang||'en';
  const pick=function(tb){if(!tb)return null;const v=(schema&&tb[schema+'.'+key]!=null)?tb[schema+'.'+key]:tb[key];return v==null?null:String(v);};
  let v=pick(RS_FIELD_TXT[lang]);if(v==null&&lang!=='en')v=pick(RS_FIELD_TXT.en);
  if(v==null)return{l:(ctx.labels&&ctx.labels[key])||rsLabel(key),h:''};
  const i=v.indexOf('|');
  return i<0?{l:v,h:''}:{l:v.slice(0,i),h:v.slice(i+1)};
}
// 'enum:a|b|obj:x' → ['enum:a|b','obj:x'] (same rule as the schema registry)
function rsAlts(t){
  const parts=String(t).split('|'),out=[];
  for(const p of parts){
    const prev=out.length?out[out.length-1]:'';
    if(prev.indexOf('enum:')===0&&!/^(enum|obj|list|prof):/.test(p))out[out.length-1]+='|'+p;
    else out.push(p);
  }
  return out;
}
const RS_SIMPLE=['str','num','bool','len','url','entity','tmpl','color'];
function rsIsSimple(a){return RS_SIMPLE.indexOf(a)>=0||a.indexOf('enum:')===0;}
// the simple alternative of a union that fits the value now set (null → only YAML can show it)
function rsPickSimple(alts,v){
  const s=alts.filter(rsIsSimple);
  if(!s.length)return null;
  if(v===undefined||v===null)return s[0];
  const ty=typeof v;
  if(ty==='boolean')return s.indexOf('bool')>=0?'bool':null;
  if(ty==='number')return s.find(function(a){return a==='num'||a==='len';})||s.find(function(a){return a==='str';})||null;
  if(ty==='string'){
    const en=s.find(function(a){return a.indexOf('enum:')===0&&a.slice(5).split('|').indexOf(v)>=0;});
    if(en)return en;
    return s.find(function(a){return a!=='bool'&&a!=='num'&&a.indexOf('enum:')!==0;})||s.find(function(a){return a.indexOf('enum:')===0;})||null;
  }
  return null;
}

// ---- shared data: icon list (from Home Assistant itself), entity index ----------------------
let rsIconList=null,rsIconP=null;
function rsLoadIcons(){
  if(rsIconList)return Promise.resolve(rsIconList);
  if(rsIconP)return rsIconP;
  if(typeof fetch!=='function')return Promise.resolve(null);
  rsIconP=fetch('/static/mdi/iconList.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
    .then(function(l){rsIconList=(Array.isArray(l)?l:[]).map(function(x){return{n:'mdi:'+x.name,k:(x.keywords||[]).join(' ').toLowerCase()};});return rsIconList;})
    .catch(function(){rsIconP=null;return null;});
  return rsIconP;
}
function rsEntityIndex(hass){
  const st=(hass&&hass.states)||{},ents=(hass&&hass.entities)||{},devs=(hass&&hass.devices)||{},areas=(hass&&hass.areas)||{};
  return Object.keys(st).map(function(id){
    const s=st[id],a=s.attributes||{};
    const reg=ents[id]||{};
    const aid=reg.area_id||(reg.device_id&&devs[reg.device_id]&&devs[reg.device_id].area_id)||'';
    const area=aid&&areas[aid]?(areas[aid].name||''):'';
    return{id:id,dom:id.split('.')[0],name:a.friendly_name||'',area:area,state:s.state,unit:a.unit_of_measurement||''};
  });
}

// ---- field shell ------------------------------------------------------------------------------
function rsFieldBox(label,key,wide,msgs){
  const box=rsEl('div',{class:'pf-field'+(wide?' wide':''),'data-key':key});
  box.appendChild(rsEl('label',{class:'pf-l',text:label}));
  return box;
}
// pinned validation: the schema's findings for this key, under the field (refreshed in place)
function rsMsgs(box,msgs){
  Array.prototype.slice.call(box.children).forEach(function(c){if(c.classList.contains('v'))c.remove();});
  box.classList.toggle('has-error',(msgs||[]).some(function(m){return m.level==='error';}));
  (msgs||[]).forEach(function(m){box.appendChild(rsEl('div',{class:'pf-msg v '+m.level,text:m.msg}));});
}

// ---- pickers (dropdown list under an input, inside the studio's shadow root) ------------------
function rsPicker(input,getItems,onPick,render){
  const wrap=rsEl('div',{class:'rs-pick'});
  input.parentNode&&input.parentNode.replaceChild(wrap,input);
  wrap.appendChild(input);
  const list=rsEl('div',{class:'rs-list',role:'listbox'});
  wrap.appendChild(list);
  let items=[],act=-1;
  const close=function(){wrap.classList.remove('open');act=-1;};
  const paint=function(){
    list.innerHTML='';
    items.slice(0,60).forEach(function(it,i){
      const row=rsEl('div',{class:'rs-opt'+(i===act?' act':''),role:'option'});
      render(row,it);
      row.addEventListener('mousedown',function(e){e.preventDefault();onPick(it);close();});
      list.appendChild(row);
    });
    if(!items.length)list.appendChild(rsEl('div',{class:'rs-opt none',text:'—'}));
  };
  // on focus the whole list (the value already set is not a search); typing filters it
  const refresh=function(q){Promise.resolve(getItems(q)).then(function(r){items=r||[];act=-1;paint();});};
  input.addEventListener('focus',function(){wrap.classList.add('open');refresh('');});
  input.addEventListener('input',function(){wrap.classList.add('open');refresh(input.value);});
  input.addEventListener('blur',function(){setTimeout(close,120);});
  input.addEventListener('keydown',function(e){
    if(!wrap.classList.contains('open'))return;
    if(e.key==='ArrowDown'){e.preventDefault();act=Math.min(items.length-1,act+1);paint();}
    else if(e.key==='ArrowUp'){e.preventDefault();act=Math.max(0,act-1);paint();}
    else if(e.key==='Enter'&&act>=0&&items[act]){e.preventDefault();onPick(items[act]);close();}
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}
  });
  wrap._rsClose=close;
  return wrap;
}
// entity picker: search id / friendly name / area, preferred domains first, live state shown
function rsEntityInput(ctx,value,domains,onChange,ph){
  const inp=rsEl('input',{type:'text',class:'pf-in',spellcheck:'false',placeholder:ph||((domains&&domains[0]||'light')+'.living_room')});
  inp.value=value||'';
  const hint=rsEl('div',{class:'pf-sub'});
  const showHint=function(){
    const v=inp.value.trim();
    const st=v&&ctx.hass&&ctx.hass.states&&ctx.hass.states[v];
    hint.className='pf-sub'+(v&&!st?' warn':'');
    hint.textContent=!v?'':(st?((st.attributes&&st.attributes.friendly_name?st.attributes.friendly_name+' · ':'')+st.state+(st.attributes&&st.attributes.unit_of_measurement?' '+st.attributes.unit_of_measurement:'')):ctx.t('ent_missing'));
  };
  const box=rsEl('div',{class:'pf-ent'});box.appendChild(inp);
  rsPicker(inp,function(q){
    q=String(q||'').trim().toLowerCase();
    const idx=rsEntityIndex(ctx.hass);
    const pref=domains||[];
    return idx.filter(function(e){return!q||e.id.toLowerCase().indexOf(q)>=0||e.name.toLowerCase().indexOf(q)>=0||e.area.toLowerCase().indexOf(q)>=0;})
      .sort(function(a,b){const pa=pref.indexOf(a.dom)<0?99:pref.indexOf(a.dom),pb=pref.indexOf(b.dom)<0?99:pref.indexOf(b.dom);return pa-pb||a.id.localeCompare(b.id);});
  },function(e){inp.value=e.id;showHint();onChange(e.id);},function(row,e){
    row.appendChild(rsEl('span',{class:'o-main',text:e.name||e.id}));
    row.appendChild(rsEl('span',{class:'o-sub',text:e.id+(e.area?' · '+e.area:'')}));
    row.appendChild(rsEl('span',{class:'o-st',text:e.state+(e.unit?' '+e.unit:'')}));
  });
  inp.addEventListener('change',function(){showHint();onChange(inp.value.trim()||undefined);});
  box.appendChild(hint);showHint();
  return box;
}
function rsIconInput(ctx,value,onChange){
  const box=rsEl('div',{class:'pf-icon'});
  const prev=rsIcon(value||'mdi:help-circle-outline');prev.classList.add('pf-icprev');
  const inp=rsEl('input',{type:'text',class:'pf-in',spellcheck:'false',placeholder:'mdi:lightbulb'});
  inp.value=value||'';
  box.appendChild(prev);box.appendChild(inp);
  rsPicker(inp,function(q){
    q=String(q||'').trim().toLowerCase().replace(/^mdi:/,'');
    return rsLoadIcons().then(function(list){
      if(!list)return[];
      if(!q)return list.slice(0,60);
      const a=[],b=[];
      for(const x of list){if(x.n.indexOf(q)>=0)a.push(x);else if(x.k.indexOf(q)>=0)b.push(x);if(a.length>60)break;}
      return a.concat(b).slice(0,60);
    });
  },function(x){inp.value=x.n;prev.setAttribute('icon',x.n);onChange(x.n);},function(row,x){
    row.classList.add('ic');row.appendChild(rsIcon(x.n));row.appendChild(rsEl('span',{class:'o-main',text:x.n}));
  });
  inp.addEventListener('change',function(){const v=inp.value.trim();prev.setAttribute('icon',v||'mdi:help-circle-outline');onChange(v||undefined);});
  return box;
}

// ---- simple widgets ----------------------------------------------------------------------------
function rsSimpleWidget(ctx,a,value,onChange,o){
  o=o||{};
  if(a==='bool'){
    const cb=rsEl('input',{type:'checkbox',class:'pf-cb'});cb.checked=value===true;
    cb.addEventListener('change',function(){onChange(cb.checked?true:(o.dflt===true?false:undefined));});
    return cb;
  }
  if(a.indexOf('enum:')===0){
    const sel=rsEl('select',{class:'pf-in'});
    sel.appendChild(rsEl('option',{value:'',text:o.ph?'— '+o.ph+' —':(o.dflt!==undefined?'— '+ctx.t('dflt')+' ('+o.dflt+') —':'— '+ctx.t('not_set')+' —')}));
    a.slice(5).split('|').forEach(function(v){sel.appendChild(rsEl('option',{value:v,text:v===''?'(empty)':v}));});
    if(value!==undefined&&value!==null&&a.slice(5).split('|').indexOf(String(value))<0)sel.appendChild(rsEl('option',{value:String(value),text:String(value)+' ?'}));
    sel.value=value==null?'':String(value);
    sel.addEventListener('change',function(){onChange(sel.value===''?undefined:sel.value);});
    return sel;
  }
  if(a==='entity')return rsEntityInput(ctx,value,o.domains,onChange,o.ph);
  if(a==='color'){
    const box=rsEl('div',{class:'pf-color'});
    const sw=rsEl('input',{type:'color'});
    const tx=rsEl('input',{type:'text',class:'pf-in',spellcheck:'false',placeholder:'#ffb35c / rgba(…) / var(--…)'});
    tx.value=value||'';
    if(/^#[0-9a-f]{6}$/i.test(value||''))sw.value=value;else sw.classList.add('unset'); // no colour set: not a black swatch
    sw.addEventListener('input',function(){sw.classList.remove('unset');tx.value=sw.value;});
    sw.addEventListener('change',function(){tx.value=sw.value;onChange(sw.value);});
    tx.addEventListener('change',function(){const v=tx.value.trim();const hex=/^#[0-9a-f]{6}$/i.test(v);if(hex)sw.value=v;sw.classList.toggle('unset',!hex);onChange(v||undefined);});
    box.appendChild(sw);box.appendChild(tx);
    return box;
  }
  if(a==='tmpl'){
    const ta=rsEl('textarea',{class:'pf-in mono',rows:'2',spellcheck:'false',placeholder:'{{ states(\'sensor.x\') }}'});ta.value=value==null?'':String(value);
    ta.addEventListener('change',function(){onChange(ta.value===''?undefined:ta.value);});
    return ta;
  }
  if(o.icon)return rsIconInput(ctx,value,onChange);
  const inp=rsEl('input',{type:a==='num'?'number':'text',class:'pf-in',spellcheck:'false'});
  if(a==='num')inp.step='any';
  if(a==='len')inp.placeholder='10% · 24px';
  if(a==='url')inp.placeholder='/local/…';
  if(o&&o.dflt!=null&&typeof o.dflt!=='object'&&!inp.placeholder)inp.placeholder=String(o.dflt)+' · '+ctx.t('dflt'); // 8.0.0-beta.3: an empty field shows the value it falls back to
  if(o.ph)inp.placeholder=o.ph; // the value a room inherits from the shared defaults
  inp.value=value==null?'':String(value);
  // suggestions grounded in the config or Home Assistant (section / group / room ids, areas…);
  // any other value can still be typed
  if(o.choices&&o.choices.length&&a!=='num'){
    const dl=rsEl('datalist',{id:'rs-dl-'+Math.random().toString(36).slice(2)});
    o.choices.forEach(function(c){dl.appendChild(rsEl('option',{value:c[0],label:c[1]!==c[0]?c[1]:null}));});
    inp.setAttribute('list',dl.id);
    const box=rsEl('div',{class:'pf-dl'});box.appendChild(inp);box.appendChild(dl);
    inp.addEventListener('change',function(){const v=inp.value.trim();if(v===''){onChange(undefined);return;}onChange(v);});
    return box;
  }
  inp.addEventListener('change',function(){
    const v=inp.value.trim();
    if(v===''){onChange(undefined);return;}
    onChange((a==='num'||typeof value==='number')&&isFinite(Number(v))?Number(v):v); // a number stays a number
  });
  if(a==='url'){
    const box=rsEl('div',{class:'pf-url'});box.appendChild(inp);
    const img=rsEl('div',{class:'pf-thumb'});
    const set=function(){img.style.backgroundImage=inp.value.trim()?'url("'+inp.value.trim().replace(/"/g,'%22')+'")':'';};
    inp.addEventListener('change',set);set();
    box.appendChild(img);
    if(ctx.hass&&typeof ctx.hass.fetchWithAuth==='function'){ // 8.17.0: a file straight from the form, made smaller on the way
      const msg=rsEl('div',{class:'pf-sub pf-upm',text:RS_PIC_NOTES[inp.value]||''});
      rsPicButton({t:ctx.t,hass:ctx.hass,I:ctx.I,msg:msg,bare:true,onUrl:function(u,r){
        RS_PIC_NOTES[u]=r.note;inp.value=u;set();onChange(u); // the form is drawn again after the change: the note goes with the address
      }}).forEach(function(x){box.appendChild(x);});
      return rsEl('div',{class:'pf-urlw'},[box,msg]);
    }
    return box;
  }
  return inp;
}
// YAML for structured values (lists, objects, conditions, cards…): committed only when it parses
function rsYamlWidget(ctx,value,onChange,rows){
  const box=rsEl('div',{class:'pf-yaml'});
  const ta=rsEl('textarea',{class:'pf-in mono',rows:String(rows||3),spellcheck:'false'});
  ta.value=value===undefined?'':ctx.I.yaml.s(value);
  const err=rsEl('div',{class:'pf-msg error'});
  ta.addEventListener('change',function(){
    const s=ta.value;
    if(!s.trim()){err.textContent='';onChange(undefined);return;}
    const r=ctx.I.yaml.pe(s);
    if(r.err){err.textContent=r.err;return;}
    err.textContent='';onChange(r.val);
  });
  box.appendChild(ta);box.appendChild(err);
  return box;
}

// ---- action builder (same types and keys as the editor's, ROC_ACT_TYPES) ----------------------
function rsActType(ctx,a){
  if(a===undefined||a===null||a==='')return'';
  if(typeof a!=='object'||Array.isArray(a))return'custom';
  if('condition'in a)return Object.keys(a).every(function(k){return k==='condition'||k==='then'||k==='else';})&&rsCoParse(a.condition)?'when':'custom'; // 8.20.0
  const t=a.action;
  if(t==='call-service')return(a.service||a.perform_action)?'perform-action':'custom';
  return rsActTypes(ctx).some(function(x){return x[0]===t;})?t:'custom';
}
function rsActionWidget(ctx,value,onChange,o){
  const box=rsEl('div',{class:'pf-act'});
  const t0=rsActType(ctx,value);
  const sel=rsEl('select',{class:'pf-in'});
  rsActTypes(ctx).forEach(function(x){sel.appendChild(rsEl('option',{value:x[0],text:x[1]}));});
  sel.value=t0;
  box.appendChild(sel);
  const body=rsEl('div',{class:'pf-actbody'});box.appendChild(body);
  let cur=value;
  const A=function(){return(cur&&typeof cur==='object'&&!Array.isArray(cur))?cur:{};};
  // KEEP: same type → start from the old object; another type → a new one (confirmation / haptic carried)
  const base=function(t){
    const a=A();
    if(rsActType(ctx,cur)===t)return JSON.parse(rsJ(a));
    const n={action:t};
    ['confirmation','haptic'].concat(/popup$/.test(t)&&/popup$/.test(String(a.action))?['title','size','content']:[]).forEach(function(k){if(a[k]!==undefined)n[k]=JSON.parse(rsJ(a[k]));}); // from one popup to the other with all it has
    return n;
  };
  const commit=function(v){cur=v;onChange(v);};
  const field=function(label,w){const f=rsEl('div',{class:'pf-sub2'});f.appendChild(rsEl('label',{class:'pf-l',text:label}));f.appendChild(w);body.appendChild(f);};
  const opts=function(list,val,cb){
    const s=rsEl('select',{class:'pf-in'});s.appendChild(rsEl('option',{value:'',text:'— '+ctx.t('choose')+' —'}));
    list.forEach(function(x){s.appendChild(rsEl('option',{value:x[0],text:x[1]}));});
    if(val&&!list.some(function(x){return x[0]===String(val);}))s.appendChild(rsEl('option',{value:String(val),text:val+' ?'}));
    s.value=val==null?'':String(val);s.addEventListener('change',function(){cb(s.value);});return s;
  };
  const set=function(t,k,v){const n=base(t);n.action=t;if(v===undefined||v==='')delete n[k];else n[k]=v;commit(n);};
  const draw=function(t){
    body.innerHTML='';let late=null;
    const a=A(),same=rsActType(ctx,cur)===t;
    if(t==='more-info'||t==='toggle')field(ctx.t('f_entity'),rsEntityInput(ctx,same?a.entity:(o&&o.entity)||'',null,function(v){set(t,'entity',v);}));
    else if(t==='lights'){field(ctx.t('f_entity'),rsEntityInput(ctx,same?a.entity:'',['light','switch'],function(v){set(t,'entity',v);}));const rw=rsSimpleWidget(ctx,'str',same?a.room:'',function(v){set(t,'room',v);},{choices:(ctx.choices&&ctx.choices('rooms'))||null});field(ctx.t('f_room'),rw);} // 7.4.0: a light, or a room's light controls
    else if(t==='heating'){field(ctx.t('f_entity'),rsEntityInput(ctx,same?a.entity:'',['climate'],function(v){set(t,'entity',v);})); // 7.2.0: the heating controller of this thermostat
      field(ctx.t('f_view'),opts([['controller',ctx.t('hv_controller')],['simple',ctx.t('hv_simple')],['check',ctx.t('hv_check')],['log',ctx.t('hv_log')]],same?a.view:'',function(v){set(t,'view',v);}));} // 7.5.0: what it opens
    else if(t==='navigate'){const i=rsSimpleWidget(ctx,'str',same?(a.navigation_path!==undefined?a.navigation_path:a.path):'',function(v){const n=base(t);delete n.path;if(v)n.navigation_path=v;else delete n.navigation_path;commit(n);});i.placeholder='/lovelace/0';field(ctx.t('f_path'),i);}
    else if(t==='url'){const i=rsSimpleWidget(ctx,'str',same?(a.url_path!==undefined?a.url_path:a.url):'',function(v){const n=base(t);delete n.url;if(v)n.url_path=v;else delete n.url_path;commit(n);});i.placeholder='https://…';field('URL',i);}
    else if(t==='perform-action'){
      const svc=rsSimpleWidget(ctx,'str',same?(a.perform_action!==undefined?a.perform_action:a.service):'',function(v){const n=base(t);delete n.service;if(n.service_data!==undefined&&n.data===undefined)n.data=n.service_data;delete n.service_data;if(v)n.perform_action=v;else delete n.perform_action;commit(n);});
      svc.placeholder='script.turn_on';
      const dl=rsEl('datalist',{id:'rs-svc-'+Math.random().toString(36).slice(2)});
      const sv=(ctx.hass&&ctx.hass.services)||{};Object.keys(sv).forEach(function(d){Object.keys(sv[d]).forEach(function(s){dl.appendChild(rsEl('option',{value:d+'.'+s}));});});
      svc.setAttribute('list',dl.id);body.appendChild(dl);
      field(ctx.t('f_service'),svc);
      const te=same&&a.target&&typeof a.target==='object'&&typeof a.target.entity_id==='string'?a.target.entity_id:'';
      field(ctx.t('f_target'),rsEntityInput(ctx,te,null,function(v){const n=base(t);const tg=(n.target&&typeof n.target==='object')?Object.assign({},n.target):{};if(v)tg.entity_id=v;else delete tg.entity_id;if(Object.keys(tg).length)n.target=tg;else delete n.target;commit(n);}));
      field(ctx.t('f_data'),rsYamlWidget(ctx,same?(a.data!==undefined?a.data:a.service_data):undefined,function(v){const n=base(t);delete n.service_data;if(v&&typeof v==='object')n.data=v;else delete n.data;commit(n);},2));
    }
    else if(t==='open-section')field(ctx.t('f_section'),opts(((ctx.work.sections)||[]).map(function(s){return[String(s.id||''),String(s.title||s.id||'')];}),same?a.section:'',function(v){set(t,'section',v);}));
    else if(t==='shared'){ // 8.5.0: one of the card's shared actions
      const L=Array.isArray(ctx.work.actions)?ctx.work.actions:[],cur1=same?a.id:'';
      field(ctx.t('f_shared'),opts(L.filter(rsIsObj).map(function(x){return[String(x.id),String(x.name||x.id)];}),cur1,function(v){set(t,'id',v);draw(t);}));
      const i=L.findIndex(function(x){return x&&String(x.id)===String(cur1);});
      if(!L.length)body.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('sh_none')}));
      if(i>=0&&ctx.goPath)body.appendChild(rsEl('div',{class:'pf-links'},[
        rsEl('button',{type:'button',class:'pf-link','data-act':'sh-edit',text:ctx.t('sh_edit',{n:rsActUses(ctx.work,cur1)}),onclick:function(){ctx.goPath('actions['+i+']');}}),
        rsEl('button',{type:'button',class:'pf-link','data-act':'sh-copy',text:ctx.t('sh_copy'),onclick:function(){commit(JSON.parse(rsJ(L[i].do||{action:'none'})));ctx.rerender();}})]));
    }
    else if(t==='switch-room')field(ctx.t('room'),opts(((ctx.work.rooms)||[]).map(function(r){return[String(r.id||''),String(r.name||r.id||'')];}),same?a.room:'',function(v){set(t,'room',v);}));
    else if(t==='toggle-group'||t==='show-group'||t==='hide-group'){
      const ids=[];[].concat(ctx.scope.groups||[],ctx.work.groups||[]).forEach(function(g){if(g&&g.id&&ids.indexOf(g.id)<0)ids.push(g.id);});
      field(ctx.t('f_group'),opts(ids.map(function(g){return[g,g];}),same?a.group:'',function(v){set(t,'group',v);}));
    }
    else if(t==='popup'||t==='browser-mod-popup'){ // 8.0.0: title, size and the content — a card, in its own editor
      const ti=rsSimpleWidget(ctx,'str',same?a.title:'',function(v){set(t,'title',v);});field(ctx.t('f_title'),ti);
      field(ctx.t('f_size'),opts((t==='popup'?RS_NC_OWN:RS_NC_SIZES).map(function(x){return[x,x];}),same?a.size:'',function(v){set(t,'size',v);}));
      const ct=same?a.content:undefined;
      const y=rsYamlWidget(ctx,ct,function(v){const n=base(t);if(v===undefined)delete n.content;else n.content=v;commit(n);ctx.rerender();},rsNcIsCard(ct)?10:3);
      if(rsNcIsCard(ct))late=rsNest(ctx,ctx.t('f_content')+' · YAML','y:'+((o&&o.rel)||'')+t,0,y);else field(ctx.t('f_content'),y); // 8.20.0: the cards themselves first
    }
    else if(t==='when'){ // 8.20.0: one action or another, by a condition
      const w=same?A():{condition:{entity:'',state:'on'},then:cur};
      const wset=function(k,v){const n=JSON.parse(rsJ(rsActType(ctx,cur)==='when'?A():w));if(v===undefined){if(k==='condition')n[k]={};else delete n[k];}else n[k]=v;commit(n);};
      field(ctx.t('cv_when'),rsCondWidget(ctx,w.condition,function(v){wset('condition',v);}));
      field(ctx.t('co_then'),rsActionWidget(ctx,w.then,function(v){wset('then',v);},{entity:o&&o.entity,shared:true}));
      field(ctx.t('cv_else'),rsActionWidget(ctx,w.else,function(v){wset('else',v);},{entity:o&&o.entity,shared:true}));
    }
    else if(t==='custom')field('YAML',rsYamlWidget(ctx,cur,function(v){commit(v);ctx.rerender();},3));
    // the cards of a popup anywhere in this action (then / else, perform-action browser_mod.popup…)
    const ncs=[];if(t!=='when')rsNcWalkAction(A(),[],ncs,null);
    const pop=(t==='popup'||t==='browser-mod-popup')&&same&&!rsNcIsCard(a.content)&&a.content===undefined;
    const ncb=rsNcBox(ctx,ncs,A(),function(v){commit(v);},pop?{add:function(n){const nn=base(t);nn.content=n;commit(nn);},addLabel:ctx.t('nc_choose')}:null);
    if(ncb)body.appendChild(ncb);
    if(late)body.appendChild(late);
    // 8.5.0: anything longer than a tap on one entity can be shared with other places
    if(ctx.shareAct&&same&&!(o&&o.shared)&&['popup','browser-mod-popup','perform-action','url','custom','when'].indexOf(t)>=0&&rsIsObj(cur)&&(cur.condition!==undefined||cur.action!==undefined))
      body.appendChild(rsEl('div',{class:'pf-links'},[rsEl('button',{type:'button',class:'pf-link','data-act':'sh-share',title:ctx.t('sh_share_h'),text:ctx.t('sh_share'),onclick:function(){ctx.shareAct(cur);}})]));
  };
  sel.addEventListener('change',function(){
    const t=sel.value;
    if(t===''){commit(undefined);draw('');return;}
    if(t==='custom'){draw('custom');return;}
    if(t==='when'){const n={condition:{}};if(rsIsObj(cur)&&cur.action)n.then=JSON.parse(rsJ(cur));commit(n);draw(t);return;}
    const n=base(t);n.action=t;
    if((t==='more-info'||t==='toggle')&&!n.entity&&o&&o.entity)n.entity=o.entity;
    commit(n);draw(t);
  });
  draw(t0);
  return box;
}


// ---- nested objects and lists (Phase 4b, v6.45.0) -------------------------------------------------
// `obj:X` and `list:X` keys whose schema X the registry knows get a sub-form / a list editor, so
// sections and their tiles, the nav, light controls, the overview page, cover controls… are forms
// too. Schemas built on conditions stay YAML (a form would not be simpler). Depth is capped.
const RS_YAML_SCHEMAS=['cond','condVal','companion','ovSideCard'];
const RS_MAX_DEPTH=4;   // an empty object further down is not offered as a form
const RS_MAX_DEEP=9;    // 8.20.0: …but one that holds something is, and so is any list (an appliance's programs, a room's controls)
function rsFormSchema(name){const S=RocSchema.ROC_SCHEMA;return(name&&S[name]&&RS_YAML_SCHEMAS.indexOf(name)<0)?S[name]:null;}
// a shared value shown as a placeholder: the card's placeholder sketch by name, long values cut
function rsShort(ctx,v){
  const s=String(v);
  if(ctx.I&&ctx.I.isStubImg&&ctx.I.isStubImg(s))return ctx.t('stub_img');
  return s.length>48?s.slice(0,45)+'…':s;
}
function rsIsObj(v){return!!v&&typeof v==='object'&&!Array.isArray(v);}
function rsCount(v){return rsIsObj(v)?Object.keys(v).length:(Array.isArray(v)?v.length:0);}
// a short name for a list item: its title / name / id / entity…
function rsItemLabel(it,i,ctx){
  if(it==null||it==='')return'#'+(i+1);
  if(typeof it!=='object')return String(it);
  const v=it.title||it.name||it.id||it.entity||(it.daylight!==undefined&&ctx?ctx.t('day_t'):'')||(it.condition&&ctx?rsCoLine(ctx,it.condition):'')||(it.pill&&(it.pill.entity||it.pill.text))||(it.card&&it.card.type)||it.type||(it.position!=null?String(it.position)+' %':'')||(it.value!=null?String(it.value):'');
  return v?String(v):'#'+(i+1);
}
function rsNest(ctx,label,openKey,count,body,extra){
  const d=rsEl('details',{class:'pf-nest','data-nest':openKey});
  if(ctx.open.has(openKey))d.open=true;
  d.addEventListener('toggle',function(){if(d.open)ctx.open.add(openKey);else ctx.open.delete(openKey);});
  const sm=rsEl('summary',null,[rsEl('span',{class:'nl',text:label}),rsEl('span',{class:'n',text:count?String(count):''})]);
  (extra||[]).forEach(function(x){sm.appendChild(x);});
  d.appendChild(sm);d.appendChild(body);
  return d;
}
// the fields of one object of schema `name`; keys the schema does not know stay (YAML box)
function rsObjForm(ctx,name,obj,onChange,o){
  const sch=rsFormSchema(name);
  let cur=rsIsObj(obj)?obj:{};
  const grid=rsEl('div',{class:'pf-grid pf-subgrid'});
  const set=function(k,v){const n=Object.assign({},cur);if(v===undefined)delete n[k];else n[k]=v;cur=n;onChange(Object.keys(n).length?n:undefined);};
  const only=name==='ovRow'?RS_OVROW_KEYS[cur.type||'entity']:null; // 8.4.0: a status row shows what its kind reads
  Object.keys(sch.keys).forEach(function(k){
    const def=sch.keys[k];if(def.legacy&&cur[k]===undefined)return;
    if(only&&cur[k]===undefined&&only.concat(RS_OVROW_ALL).indexOf(k)<0)return;
    grid.appendChild(rsKeyField(ctx,k,def,cur[k],function(v){set(k,v);},{depth:o.depth,rel:o.rel+'.'+k,item:cur,schema:name}));
  });
  if(name==='blindFilm'&&ctx.tryOut)grid.insertBefore(rsEl('div',{class:'pf-field wide','data-key':'_film_try'},[rsEl('button',{type:'button',class:'btn sm','data-act':'film-try',onclick:function(){ctx.tryOut('film');}},[rsIcon('mdi:play'),rsEl('span',{text:ctx.t('film_try')})])]),grid.firstChild); // 8.20.0
  const other={};Object.keys(cur).forEach(function(k){if(!sch.keys[k]&&!(sch.hide&&sch.hide.indexOf(k)>=0))other[k]=cur[k];});
  if(Object.keys(other).length){
    const ob=rsFieldBox(ctx.t('other_keys'),'_other',true);
    ob.appendChild(rsYamlWidget(ctx,other,function(v){
      if(v===undefined)v={};if(!rsIsObj(v))return;
      const n=Object.assign({},cur);Object.keys(other).forEach(function(k){if(!(k in v))delete n[k];});Object.assign(n,v);cur=n;onChange(n);
    },2));
    grid.appendChild(ob);
  }
  return grid;
}
// a list of objects of schema `name`: one collapsible row per item, add / move / remove.
// A schema with `scalar` (light entities, nav chips…) keeps a plain string item a string.
function rsListWidget(ctx,name,arr,onChange,o){
  const sch=rsFormSchema(name);
  let cur=Array.isArray(arr)?arr:[];
  const box=rsEl('div',{class:'pf-list'});
  const sk=sch.scalar;
  const commit=function(n,rebuild){cur=n;onChange(n.length?n:undefined);if(rebuild)ctx.rerender();};
  cur.forEach(function(it,i){
    const rel=o.rel+'['+i+']';
    const scalar=sk&&(it==null||typeof it!=='object');
    const obj=scalar?(function(){const x={};if(it!=null&&it!=='')x[sk]=it;return x;})():it;
    const btn=function(icon,act,title,fn,dis){return rsEl('button',{type:'button',class:'pf-ib','data-act':act,title:title,'aria-label':title,disabled:dis?true:null,onclick:function(e){e.preventDefault();e.stopPropagation();fn();}},[rsIcon(icon)]);};
    const tools=rsEl('span',{class:'pf-tools'},[
      btn('mdi:arrow-up','up',ctx.t('move_up'),function(){const n=cur.slice();n.splice(i-1,0,n.splice(i,1)[0]);commit(n,true);},i===0),
      btn('mdi:arrow-down','down',ctx.t('move_down'),function(){const n=cur.slice();n.splice(i+1,0,n.splice(i,1)[0]);commit(n,true);},i===cur.length-1),
      btn('mdi:delete-outline','remove',ctx.t('remove'),function(){const n=cur.slice();n.splice(i,1);commit(n,true);}),
    ]);
    let body;
    if(!rsIsObj(obj)||o.depth>=RS_MAX_DEEP)body=rsYamlWidget(ctx,it,function(v){const n=cur.slice();n[i]=v;commit(n);},3);
    else body=rsObjForm(ctx,name,obj,function(v){
      let nv=v===undefined?{}:v;
      if(scalar&&Object.keys(nv).every(function(k){return k===sk;}))nv=nv[sk]!==undefined?nv[sk]:''; // still just the entity: stays a plain string
      const n=cur.slice();n[i]=nv;commit(n);
    },{depth:o.depth+1,rel:rel});
    const row=rsNest(ctx,name==='ovRow'&&!obj.name&&obj.type&&obj.type!=='entity'?ctx.t('ovr_'+obj.type):rsItemLabel(obj,i,ctx),'n:'+rel,0,body,[tools]);
    row.classList.add('pf-item');
    ctx.pin(row,rel,true);
    box.appendChild(row);
  });
  box.appendChild(rsEl('button',{type:'button',class:'pf-add','data-act':'add-item',onclick:function(){
    const n=cur.slice();n.push(sk&&cur.every(function(x){return x==null||typeof x!=='object';})?'':{});
    const k='n:'+o.rel+'['+(n.length-1)+']';ctx.open.add(k);if(ctx.focusNest)ctx.focusNest(k);commit(n,true);
  }},[rsIcon('mdi:plus'),rsEl('span',{text:ctx.t('add_item')})]));
  return box;
}
// 8.23.0: whose picture is on a screen: one entity, or several of which the one that plays is shown. One stays a plain value.
function rsPlayersInput(ctx,value,onChange){
  let cur=(Array.isArray(value)?value:[value]).filter(Boolean);
  const box=rsEl('div',{class:'pf-slist'}),dom=['media_player','image'];
  const commit=function(n,rebuild){cur=n;onChange(n.length>1?n:n[0]);if(rebuild)ctx.rerender();};
  cur.forEach(function(v,i){
    const w=rsEntityInput(ctx,v,dom,function(nv){const n=cur.slice();if(nv)n[i]=nv;else n.splice(i,1);commit(n,!nv);});
    box.appendChild(rsEl('div',{class:'pf-srow'},[w,rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=cur.slice();n.splice(i,1);commit(n,true);}},[rsIcon('mdi:close')])]));
  });
  box.appendChild(rsEl('div',{class:'pf-srow add'},[rsEntityInput(ctx,'',dom,function(nv){if(nv&&cur.indexOf(nv)<0)commit(cur.concat([nv]),true);},cur.length?ctx.t('player_more'):null)]));
  return box;
}
// a list of plain values (list:str / list:len): one input per value
function rsScalarList(ctx,a,arr,onChange,o){
  let cur=Array.isArray(arr)?arr.slice():[];
  const box=rsEl('div',{class:'pf-slist'});
  const commit=function(n,rebuild){cur=n;onChange(n.length?n:undefined);if(rebuild)ctx.rerender();};
  cur.forEach(function(v,i){
    const w=rsSimpleWidget(ctx,a,v,function(nv){const n=cur.slice();if(nv===undefined)n.splice(i,1);else n[i]=nv;commit(n,nv===undefined);},{choices:o.choices});
    box.appendChild(rsEl('div',{class:'pf-srow'},[w,rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=cur.slice();n.splice(i,1);commit(n,true);}},[rsIcon('mdi:close')])]));
  });
  const add=rsSimpleWidget(ctx,a,undefined,function(nv){if(nv===undefined)return;commit(cur.concat([nv]),true);},{choices:o.choices,ph:ctx.t('add_value')});
  box.appendChild(rsEl('div',{class:'pf-srow add'},[add]));
  return box;
}

// ---- a slider (8.20.0): [min, max, step, unit, what the canvas shows while it moves] ----
const RS_RANGE={'blindFilm.light':[0,100,5,' %','filmLight'],'roomLight.radius':[0,50,1,' %','rlRadius'],'roomLight.glow':[0,100,5,' %','rlGlow'],'waterHeater.glow':[0,100,5,' %','whGlow'],'waterHeater.bow':[0,20,.5,' %','whBow'],'waterHeater.round':[0,100,5,' %','whRound']};
// 8.31.0: whose the numbers of cards, fingerprints and codes are: {number: name}
function rsWhoWidget(ctx,value,onChange){
  const box=rsEl('div',{class:'pf-slist'});let m=Object.keys(value||{}).map(function(k){return[k,String(value[k]==null?'':value[k])];});
  const put=function(re){const o={};m.forEach(function(r){if(r[0]!=='')o[r[0]]=r[1];});onChange(Object.keys(o).length?o:undefined);if(re)ctx.rerender();};
  const row=function(r,i){
    const a=rsEl('input',{type:'text',class:'pf-in','data-who':'n',style:'flex:0 0 84px;min-width:0;',placeholder:ctx.t('who_n'),'aria-label':ctx.t('who_n')}),b=rsEl('input',{type:'text',class:'pf-in','data-who':'name',style:'flex:1;min-width:0;',placeholder:ctx.t('who_name'),'aria-label':ctx.t('who_name')});a.value=r[0];b.value=r[1];
    const ch=function(){r[0]=a.value.trim();r[1]=b.value.trim();if(i<0){if(!r[0]||!r[1])return;m.push(r);put(true);}else put(false);};a.addEventListener('change',ch);b.addEventListener('change',ch);
    const l=[a,b];if(i>=0)l.push(rsEl('button',{type:'button',class:'pf-ib','data-act':'remove',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){m.splice(i,1);put(true);}},[rsIcon('mdi:close')]));
    return rsEl('div',{class:'pf-srow'+(i<0?' add':'')},l);};
  m.forEach(function(r,i){box.appendChild(row(r,i));});box.appendChild(row(['',''],-1));return box;
}
function rsRangeWidget(ctx,d,value,dflt,onChange,label){
  const set=value!==undefined&&value!==null&&isFinite(Number(value)),v0=set?Number(value):dflt;
  const out=rsEl('span',{class:'pf-day-v'}),r=rsEl('input',{type:'range',class:'pf-rng',min:String(d[0]),max:String(d[1]),step:String(d[2]),'aria-label':label});r.value=String(v0);
  const back=rsEl('button',{type:'button',class:'pf-link','data-act':'range-default',text:ctx.t('dflt'),onclick:function(){r.value=String(dflt);show(false);onChange(undefined);}});
  const show=function(on){out.textContent=Math.round(+r.value)+d[3];back.hidden=!on;};
  show(set);
  r.addEventListener('input',function(){show(true);if(ctx.tryOut)ctx.tryOut(d[4],+r.value);});
  r.addEventListener('change',function(){onChange(+r.value);});
  return rsEl('div',{class:'pf-range'},[r,out,back]);
}
// which keys a kind of blind does not read (they stay in the form while they are set)
const RS_BLIND_OFF={roller:['slat_count','slat_gap','slat_width','gap_color','film'],venetian:['slat_count','film'],day_night:['slat_gap','slat_width','gap_color','film'],screen:['slat_count','slat_gap','slat_width']};
const RS_BLIND_SHIFT=['shift_turns','shift_start','shift_snap','shift_legacy'];
function rsBlindReads(item,k){
  const t=item.blind_type||'roller';
  return item[k]!==undefined||!((RS_BLIND_OFF[t]||[]).indexOf(k)>=0||(t!=='day_night'&&RS_BLIND_SHIFT.indexOf(k)>=0));
}

// ---- one field for a schema key ----------------------------------------------------------------
// prof:X → X, or {portrait, landscape} of X; unions pick the alternative that fits the value:
// a simple widget, a sub-form (obj:X), a list editor (list:X) — anything else is YAML.
// o: {depth, rel (path below the form's target, for pinned messages), item, inherit, schema}
function rsKeyField(ctx,key,def,value,onChange,o){
  o=o||{};const depth=o.depth||0,rel=o.rel||key;
  if(key==='card'&&o.lschema==='element'&&rsIsWx({card:value})&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsWxField(ctx,value,onChange),rel,false); // 8.2.0
  if(key==='card'&&o.lschema==='element'&&rsIsTv({card:value})&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsTvField(ctx,value,onChange),rel,false); // 8.21.0
  if(key==='card'&&o.lschema==='element'&&rsIsWh({card:value})&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsWhField(ctx,value,onChange),rel,false); // 8.28.0
  if(key==='card'&&o.lschema==='element'&&rsIsBo({card:value})&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsBoField(ctx,value,onChange),rel,false); // 8.29.0
  if(key==='card'&&o.lschema==='element'&&rsSee({card:value})&&RS_SEE_F[rsSee({card:value}).t]&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsSeeField(ctx,value,onChange),rel,false); // 8.31.0
  if(key==='card'&&o.lschema==='element'&&rsIsRl({card:value})&&!(ctx.yamlKeys&&ctx.yamlKeys.has(rel)))return ctx.pin(rsRlField(ctx,value,onChange),rel,false); // 8.24.0
  const t=String(def.t);
  const isProf=t.indexOf('prof:')===0;
  const inner=isProf?t.slice(5):t;
  const alts=rsAlts(inner);
  const simple=rsPickSimple(alts,isProf&&rsIsObj(value)?(value.portrait!==undefined?value.portrait:value.landscape):value);
  const hasStruct=alts.some(function(a){return!rsIsSimple(a);});
  const objName=(alts.find(function(a){return a.indexOf('obj:')===0&&rsFormSchema(a.slice(4));})||'').slice(4);
  const listName=(alts.find(function(a){return a.indexOf('list:')===0&&rsFormSchema(a.slice(5));})||'').slice(5);
  const sList=alts.find(function(a){return a==='list:str'||a==='list:len';});
  const iconKey=key==='icon'&&simple==='str';
  const choices=ctx.choices?ctx.choices(key,o.schema):null;
  const inh=o.inherit;
  const kd=RS_KEY_DOMAINS[(o.schema||'')+'.'+key];
  const wo={dflt:def.d,domains:kd||(key==='base_camera'?['camera']:(key==='entity'||/entity$/.test(key)?ctx.domains:null)),icon:iconKey,choices:choices,
    ph:inh!==undefined&&inh!==null&&typeof inh!=='object'?ctx.t('shared_ph',{v:rsShort(ctx,inh)}):(RS_AUTO_ENT[(o.schema||'')+'.'+key]?rsAutoPh(ctx,(o.schema||'')+'.'+key):null)};
  const yamlMode=ctx.yamlKeys&&ctx.yamlKeys.has(rel);
  const canDeep=depth<RS_MAX_DEPTH||(depth<RS_MAX_DEEP&&(rsIsObj(value)||!!listName));
  const asObj=!yamlMode&&canDeep&&objName&&(rsIsObj(value)||(value===undefined&&!simple));
  const asList=!yamlMode&&canDeep&&!isProf&&listName&&(Array.isArray(value)||(value===undefined&&!simple));
  const asSList=!yamlMode&&!isProf&&sList&&!listName&&(value===undefined?!simple:(Array.isArray(value)&&value.every(function(x){return x==null||typeof x!=='object';})));
  const isAct=t==='action';
  const lt=rsFieldText(ctx,key,o.schema||o.lschema);
  const label=lt.l;
  const wide=isAct||asObj||asList||asSList||!simple||simple==='tmpl'||simple==='entity'||simple==='url'||iconKey||key==='clip_path'||!!RS_RANGE[(o.schema||'')+'.'+key]||(hasStruct&&(Array.isArray(value)||(rsIsObj(value)&&!isProf)));
  const box=rsFieldBox(label,key,wide);
  if(lt.h){box.appendChild(rsEl('div',{class:'pf-hint',text:lt.h}));}
  const links=rsEl('div',{class:'pf-links'});
  const link=function(txt,fn,act){links.appendChild(rsEl('button',{type:'button',class:'pf-link','data-act':act||null,text:txt,onclick:fn}));};
  const done=function(exact){if(links.childNodes.length)box.appendChild(links);ctx.pin(box,rel,exact);return box;};
  // a room that only inherits a structured value: say so, edit it in Global or copy it here
  if(value===undefined&&inh!==undefined&&inh!==null&&typeof inh==='object'){
    box.appendChild(rsEl('div',{class:'pf-inh'},[rsEl('span',{text:ctx.t('inh_shared')})]));
    link(ctx.t('inh_edit'),function(){ctx.goGlobal();},'inh-edit');
    link(ctx.t('inh_copy'),function(){onChange(JSON.parse(rsJ(inh)));ctx.open.add('n:'+rel);ctx.rerender();},'inh-copy');
    return done(false);
  }
  if(isAct){box.appendChild(rsActionWidget(ctx,value,onChange,{rel:rel,entity:o.item&&o.item.entity,shared:(o.schema||o.lschema)==='sharedAction'}));return done(false);}
  const perProf=isProf&&rsIsObj(value)&&(('portrait'in value)||('landscape'in value));
  if(perProf){
    ['portrait','landscape'].forEach(function(p){
      const row=rsEl('div',{class:'pf-prof'});row.appendChild(rsEl('span',{class:'pf-tag',text:p}));
      row.appendChild(simple?rsSimpleWidget(ctx,simple,value[p],function(v){const n=Object.assign({},value);if(v===undefined)delete n[p];else n[p]=v;value=n;onChange(Object.keys(n).length?n:undefined);},wo):rsYamlWidget(ctx,value[p],function(v){const n=Object.assign({},value);if(v===undefined)delete n[p];else n[p]=v;value=n;onChange(n);}));
      box.appendChild(row);
    });
    link(ctx.t('one_value'),function(){onChange(value.landscape!==undefined?value.landscape:value.portrait);ctx.rerender();});
    return done(false);
  }
  if(asObj){
    box.appendChild(rsNest(ctx,ctx.t('n_options',{n:rsCount(value)}),'n:'+rel,0,rsObjForm(ctx,objName,value,onChange,{depth:depth+1,rel:rel})));
    const sAlt=alts.find(rsIsSimple);
    if(sAlt)link(ctx.t('as_simple'),function(){onChange(sAlt==='bool'?true:undefined);ctx.rerender();},'as-simple');
    link(ctx.t('as_yaml'),function(){ctx.yamlKeys.add(rel);ctx.rerender();},'as-yaml');
    return done(true);
  }
  if(asList){
    box.appendChild(rsListWidget(ctx,listName,value,onChange,{depth:depth+1,rel:rel}));
    link(ctx.t('as_yaml'),function(){ctx.yamlKeys.add(rel);ctx.rerender();},'as-yaml');
    return done(true);
  }
  if(key==='who'&&o.schema==='arrLog'&&typeof value!=='string'&&!yamlMode){box.appendChild(rsWhoWidget(ctx,value,onChange));return done(false);} // 8.31.0
  if(key==='player'&&o.schema==='blindFilm'){box.appendChild(rsPlayersInput(ctx,value,onChange));return done(false);} // 8.23.0
  if(asSList){box.appendChild(rsScalarList(ctx,sList.slice(5),value,onChange,{choices:choices}));return done(false);}
  // 8.20.0: conditions, and values that depend on one, are forms (43-conditions.js)
  const cList=alts.indexOf('list:cond')>=0,cond=cList||alts.indexOf('cond')>=0,cVal=alts.indexOf('list:condVal')>=0&&Array.isArray(value),cSimple=alts.find(function(a){return rsIsSimple(a);});
  if(cond||cVal){
    const w=yamlMode?null:(cVal?rsCondValWidget(ctx,value,onChange,{simple:key==='opacity'?'num':cSimple,icon:key==='icon'}):rsCondWidget(ctx,value,onChange,{list:cList}));
    if(w){
      box.appendChild(w);
      if(cVal&&cSimple)link(ctx.t('as_simple'),function(){onChange(undefined);ctx.rerender();},'as-simple');
      link(ctx.t('as_yaml'),function(){ctx.yamlKeys.add(rel);ctx.rerender();},'as-yaml');
      return done(false);
    }
    if(yamlMode)link(ctx.t('as_form'),function(){ctx.yamlKeys.delete(rel);ctx.rerender();},'as-form');
    else if(cond)box.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('co_mixed')}));
  }
  const structured=!simple||(value!==undefined&&value!==null&&typeof value==='object');
  if(structured){
    box.appendChild(rsYamlWidget(ctx,value,onChange,Array.isArray(value)&&value.length>2?4:3));
    const ncb=rsNcField(ctx,t,value,onChange);if(ncb)box.appendChild(ncb); // 8.0.0: embedded cards → their own visual editor
    if(yamlMode&&(objName||listName)&&canDeep)link(ctx.t('as_form'),function(){ctx.yamlKeys.delete(rel);ctx.rerender();},'as-form');
    else if(alts.some(rsIsSimple)&&hasStruct)link(ctx.t('as_simple'),function(){onChange(undefined);ctx.rerender();},'as-simple');
    return done(false);
  }
  if(RS_RANGE[(o.schema||'')+'.'+key]){box.appendChild(rsRangeWidget(ctx,RS_RANGE[(o.schema||'')+'.'+key],value,def.d,onChange,label));return done(false);} // 8.20.0
  // a value that can grow into an object: show / hide "More options…" as soon as it is set / cleared
  const grows=objName&&canDeep&&(simple==='bool'||simple==='entity');
  box.appendChild(rsSimpleWidget(ctx,simple,value,grows?function(v){onChange(v);if((value===undefined||value===false)!==(v===undefined||v===false))ctx.rerender();}:onChange,wo));
  if(key==='clip_path'&&ctx.drawClip&&!Array.isArray(value))box.appendChild(rsEl('button',{type:'button',class:'btn sm','data-act':'clip-draw',onclick:function(){ctx.drawClip('clip');}},[rsIcon('mdi:vector-polygon'),rsEl('span',{text:ctx.t('clip_draw')})])); // 8.20.0
  if(isProf)link(ctx.t('per_profile'),function(){onChange({portrait:value,landscape:value});ctx.rerender();});
  if(alts.indexOf('list:condVal')>=0)link(ctx.t('as_conditions'),function(){onChange([{condition:{entity:'',state:'on'},value:value===undefined?'':value},{value:value===undefined?'':value}]);ctx.rerender();},'as-conditions');
  // a simple value that can grow into an object: `true` → {} (still on), an entity → {entity: …}
  if(objName&&canDeep&&value!==undefined){
    const ok=rsFormSchema(objName).keys;
    const grow=simple==='bool'&&value===true?{}:(simple==='entity'&&value?(ok.entity?{entity:value}:(ok.default?{default:value}:null)):null);
    if(grow)link(ctx.t('more_options'),function(){onChange(grow);ctx.open.add('n:'+rel);ctx.rerender();},'more-options');
  }
  return done(false);
}

// ---- the panel -----------------------------------------------------------------------------------
// target.kind: element | room | card (single-room card, Global, or "Card settings") | section | nav
// ctx: {t, I, hass, work, scope, item, path, findings, domains, labels, open:Set, yamlKeys:Set,
//       inherited, multi, shared (the top level a room falls back to), set(k,v), setRest(keys,obj),
//       rename(id), rerender(), goGlobal(), choices(key), select(type,id,roomIdx),
//       sectionAct(act)}
// root._rsRefresh(findings) re-pins the validation messages without rebuilding the form.
// Entity pickers that suggest only the domains a key can use (schema.key)
const RS_KEY_DOMAINS={'lightControls.adaptive':['switch'],'lightAll.entity':['light'],'ovWeather.entity':['weather'],'.weather_overlay':['weather'],'hcRoom.climate':['climate'],'hcStrategy.flow':['input_number','number','sensor'],'hcStrategy.journal':['calendar'],'hcStrategy.outdoor':['sensor'],'hcStrategy.energy':['sensor'],'hcStrategy.forecast':['weather'],'hcBlocked.entity':['select','binary_sensor','input_boolean','switch'],'hcStratRoom.climate':['climate'],'hcStratRoom.flowmeter':['input_number','number','sensor'],'heating.central_mode':['select'],'heating.water_heater':['water_heater'],'heating.boiler':['binary_sensor','switch'],'hcTariff.entity':['binary_sensor','switch','input_boolean','sensor'],'hcSupply.entity':['sensor'],'fpRoom.lights':['light','switch'],'fpLight.entity':['light','switch'],'fpRoom.climate':['climate'],'fpRoom.temperature':['sensor'],'fpRoom.humidity':['sensor'],'fpSource.anyvac':['sensor'],'fpRoom.media':['media_player'],'fpPage.presence':['sensor','person','device_tracker','input_select'],'floorplan.presence':['sensor','person','device_tracker','input_select'],'ovSignals.presence':['sensor','person','device_tracker','input_select'],'fpOpening.entity':['binary_sensor'],'fpOpening.cover':['cover'],'fpVacuum.entity':['sensor','vacuum']};
// Keys the card fills by itself when left empty (7.3.0): the placeholder names what it found
const RS_AUTO_ENT={
  'heating.central_mode':function(id,st,e){const o=st.attributes&&st.attributes.options;return e.platform==='versatile_thermostat'&&id.indexOf('select.')===0&&Array.isArray(o)&&o.indexOf('Auto')>=0&&o.indexOf('Stopped')>=0;},
  'heating.boiler':function(id,st,e){return e.platform==='versatile_thermostat'&&id.indexOf('binary_sensor.')===0&&(e.translation_key==='central_boiler_state'||/central_boiler/.test(id));}};
function rsAutoPh(ctx,k){
  const h=ctx.hass||{},E=h.entities||{},S=h.states||{},f=RS_AUTO_ENT[k];
  const id=Object.keys(E).find(function(x){return E[x]&&S[x]&&f(x,S[x],E[x]);});
  return id?ctx.t('auto_ph',{v:id}):ctx.t('auto_none');
}
// ---- 7.7.0: one place per thing ----------------------------------------------------------
// An element's keys in the same groups, in the same order, for every type: what drives it, how it
// looks, the control beside the image (blinds), where it is, what a tap does, when it shows, what
// it is linked to, and the rarely touched calibration. A key no list names is part of the look.
const RS_EL_SRC=['entity','attribute','template','text','prefix','suffix','unit','decimals','format','unavailable_text','min','max','target','vacuums','slider','card','image','state_images','conditions','label','label_template','section_status','grouping_code'];
const RS_EL_CTRL=['control'];
const RS_EL_CAL=['top_offset','shift_turns','shift_start','shift_snap','shift_legacy'];
const RS_EL_VIS=['group','visible','visible_conditions','visible_template','fade','slide'];
const RS_EL_LINK=['section','tile','nav_mini'];
// the room's (or the card's, Global's) own keys, split by where they are on the screen
const RS_ROOM_PARTS={
  main:[['main',['name','id','icon','area_match']],['photo',['base_image','base_camera','camera_refresh']]],
  image:[['image',['base_image_conditions','weather_overlay','filter_conditions','brightness_model']],['room_tap',['tap_action']]],
  cards:[['cards',['cards_above','cards_below']]],
  strip:[['strip',['hide','nav_hidden','nav_mini','weather_nav_mini','chips']]],
};
// the card's own settings, one row each in the outline
const RS_CARD_PARTS={
  layout:[['layout',['layout']],['frame',['aspect_ratio','lock_aspect','border_radius','image_fit','image_align']]],
  actions:[['shared_actions',['actions']]], // 8.5.0
  behaviour:[['presence',['room_entity','room_state_entity','follow_mode','follow_wait','follow_hold','url_sync']],['idle',['idle_return','idle_room']],['feedback',['haptic','hold_feedback','hold_color']],['image_fx',['zoom','parallax','filter_transition']]],
  ha:[['ha',['card_id','grid_options','view_layout','card_mod','test_mode']]],
};
// objects edited as a form of their own (one level up): where they live and how they are grouped
const RS_SUBS={
  nav:{owner:'card',key:'nav',schema:'nav',icon:'mdi:dots-horizontal-circle-outline',title:'nav_form',fn:'nav',groups:[
    ['main',['style','position','live','height','width','mobile_height','rows','cards_position']],['behaviour',['wheel','follow_button','dim_inactive']],
    ['nav_chips',['chips']],['nav_status',['status']],['nav_cards',['cards']],['nav_mini',['mini']]]},
  heating:{owner:'card',key:'heating',schema:'heating',icon:'mdi:radiator',title:'hc_form',fn:'heat',groups:[
    ['hc_rooms',['rooms']],['hc_quick',['quick','step','range','durations','evening','morning']],['hc_simple',['simple','normal','guard','away']],
    ['hc_house',['central_mode','water_heater','boiler','heater_alert','tariff','supply']],['hc_admin',['admin','failure_detection','log']],['hc_strategy',['strategy']]]},
  lights:{owner:'room',key:'light_controls',schema:'lightControls',icon:'mdi:tune-vertical',title:'lc_form',fn:'ctl',groups:[
    ['lc_lights',['entities']],['look',['style','columns','height','color_low','color_high','bg_off']],['lc_room',['all','adaptive']],['lc_ctl',['hold','warmth','presets','moods']],['lc_lux',['lux_sensor','lux_max']]]},
  // the overview page's own settings, one outline row per part (7.7.0)
  ovpage:{owner:'room',key:'overview',schema:'overview',icon:'mdi:view-dashboard-outline',title:'ov_page',fn:'nav',groups:[
    ['ov_grid',['grid']],['ov_status',['weather','status']],['ov_header',['header']],['ov_sides',['left','right']],['ov_dock',['dock','signals']],['ov_look',['background','transition','transition_duration','gap','padding']]]},
  tile:{owner:'room',key:'overview_tile',schema:'overviewTile',icon:'mdi:view-grid-outline',title:'tile_form',fn:'nav',groups:[
    ['main',['name','show_name','hidden','focus','chips']],['actions',['tap_action','hold_action','double_tap_action','hold_delay']]]},
};
// the overview page's parts in the outline
const RS_OV_ROW={ov_grid:{icon:'mdi:view-grid-outline',fn:'nav'},ov_status:{icon:'mdi:format-list-bulleted',fn:'info'},ov_header:{icon:'mdi:page-layout-header',fn:'info'},ov_sides:{icon:'mdi:page-layout-sidebar-left',fn:'info'},
  ov_dock:{icon:'mdi:dock-bottom',fn:'info'},ov_look:{icon:'mdi:palette-outline',fn:'mood'}};
// a room part / card part in the outline → its title, icon and colour
const RS_PART_ROW={
  image:{icon:'mdi:weather-partly-cloudy',fn:'mood',title:'p_image'},
  cards:{icon:'mdi:view-agenda-outline',fn:'info',title:'p_cards'},
  strip:{icon:'mdi:view-carousel-outline',fn:'nav',title:'p_strip'},
  layout:{icon:'mdi:view-quilt-outline',fn:'tech',title:'p_layout'},
  behaviour:{icon:'mdi:walk',fn:'tech',title:'p_behaviour'},
  actions:{icon:'mdi:share-variant-outline',fn:'ctl',title:'p_actions'}, // 8.5.0
  ha:{icon:'mdi:code-braces',fn:'tech',title:'p_ha'},
};
// group → icon in the inspector
const RS_GROUP_ICON={main:'mdi:information-outline',shows:'mdi:link-variant',look:'mdi:palette-outline',control:'mdi:tune-variant',position:'mdi:arrow-all',
  actions:'mdi:gesture-tap',visibility:'mdi:eye-outline',links:'mdi:connection',calib:'mdi:wrench-outline',advanced:'mdi:code-braces',photo:'mdi:image-outline',
  image:'mdi:weather-partly-cloudy',room_tap:'mdi:gesture-tap',cards:'mdi:view-agenda-outline',strip:'mdi:view-carousel-outline',overview:'mdi:view-dashboard-outline',
  layout:'mdi:view-quilt-outline',frame:'mdi:crop-landscape',presence:'mdi:walk',shared_actions:'mdi:share-variant-outline',idle:'mdi:timer-refresh-outline',feedback:'mdi:vibrate',image_fx:'mdi:image-filter-hdr',ha:'mdi:code-braces',
  behaviour:'mdi:cog-outline',nav_chips:'mdi:label-outline',nav_status:'mdi:home-heart',nav_cards:'mdi:card-bulleted-outline',nav_mini:'mdi:image-outline',
  ov_grid:'mdi:view-grid-outline',ov_status:'mdi:format-list-bulleted',ov_header:'mdi:page-layout-header',ov_sides:'mdi:page-layout-sidebar-left',ov_dock:'mdi:dock-bottom',ov_look:'mdi:palette-outline',
  hc_rooms:'mdi:door',hc_quick:'mdi:thermometer',hc_simple:'mdi:gesture-tap-button',hc_house:'mdi:home-thermometer-outline',hc_admin:'mdi:shield-account-outline',hc_strategy:'mdi:compass-outline',
  lc_lights:'mdi:lightbulb-outline',lc_room:'mdi:lightbulb-group-outline',lc_ctl:'mdi:gesture-tap-hold',lc_lux:'mdi:brightness-6',panel:'mdi:dock-window',content:'mdi:view-grid-outline',floorplan:'mdi:floor-plan',room_nav:'mdi:view-carousel-outline',
  fp_states:'mdi:link-variant',fp_shows:'mdi:palette-outline',fp_actions:'mdi:gesture-tap',fp_geom:'mdi:vector-square',fp_clean:'mdi:robot-vacuum'};
function rsElementGroups(order){
  const isIn=function(l){return function(k){return l.indexOf(k)>=0;};};
  const known=[].concat(RS_POS_KEYS,RS_ACT_KEYS,RS_VIS_KEYS,RS_PROF_KEYS,RS_EL_SRC,RS_EL_CTRL,RS_EL_CAL,['id']);
  return[
    ['shows',order.filter(isIn(RS_EL_SRC))],
    ['look',order.filter(function(k){return known.indexOf(k)<0;})],
    ['control',order.filter(isIn(RS_EL_CTRL))],
    ['position',order.filter(isIn(RS_POS_KEYS))],
    ['actions',order.filter(isIn(RS_ACT_KEYS))],
    ['visibility',order.filter(isIn(RS_EL_VIS))],
    ['links',order.filter(isIn(RS_EL_LINK))],
    ['calib',order.filter(isIn(RS_EL_CAL))],
  ];
}
// where a change lands: this room only, every room (Global / inherited), the whole card
function rsScope(ctx,target){
  const multi=Array.isArray(ctx.work.rooms)&&ctx.work.rooms.length>0;
  if(target.kind==='section'||target.kind==='nav'||target.kind==='heating'||(target.kind==='card'&&target.settings))return'card';
  if(target.kind==='ovpage')return'';
  if(!multi)return'';
  if(ctx.inherited||ctx.global)return'all';
  return'room';
}
function rsFormSpec(ctx,target){
  const S=RocSchema.ROC_SCHEMA;
  const item=ctx.item;
  const place=ctx.roomLabel||'';
  if(target.kind==='element'){
    const T=RS_TYPES[target.type];
    const keys=(S[RS_SCHEMA_OF[target.type]]||{keys:{}}).keys;
    const wx=target.type!=='element'?null:rsIsWx(item)?'weather_window':rsIsTv(item)?'tv_screen':rsIsRl(item)?'room_light':rsSee(item)?rsSee(item).t:null; // 8.2.0: the weather window by its own name
    return{keys:keys,title:String(item.id),icon:wx?RS_PRESETS[wx].icon:T.icon,type:ctx.t(wx?'t_'+wx:'t_'+target.type),idRow:true,rest:'element',fn:RS_TYPE_FN[target.type],
      crumb:[place,ctx.t('ol_onimg_s'),ctx.t('fn_'+RS_TYPE_FN[target.type])],desc:ctx.t(wx?'d_'+wx:'d_'+target.type),lschema:RS_SCHEMA_OF[target.type],
      groups:rsElementGroups(Object.keys(keys))};
  }
  if(target.kind==='room'&&item.floorplan&&!item.overview){
    // v6.47.0: a floor plan page — its own settings; the plan's rooms and doors are edited on the canvas
    return{keys:Object.assign({},S.room.keys,{floorplan:{t:'bool|obj:fpPage'}}),title:String(item.name||item.id||''),icon:'mdi:floor-plan',type:ctx.t('fp_page'),rest:'room',fn:'nav',
      crumb:[ctx.t('ol_pages')],desc:ctx.t('d_fppage'),groups:[['main',['id','name','icon']],['floorplan',['floorplan']],['room_nav',['hide','nav_hidden','base_image']]]};
  }
  if(target.kind==='fproom'){
    const lk=(ctx.work.rooms||[]).find(function(r){return r&&item.room!=null&&String(r.id)===String(item.room);});
    return{keys:S.fpRoom.keys,schema:'fpRoom',title:String(item.name||(lk&&((lk.overview_tile&&lk.overview_tile.name)||lk.name))||item.room||('#'+(target.idx+1))),icon:'mdi:vector-square',type:ctx.t('t_fproom'),rest:'object',fn:'nav',crumb:[place,ctx.t('ol_onplan')],
      groups:[['main',['name','room','floor','floor_color']],['fp_states',['lights','climate','temperature','humidity','media']],['fp_clean',['area','anyvac_room']],['fp_actions',['tap_action','hold_action']],['fp_geom',['label_at','polygon']]]};
  }
  if(target.kind==='fpitem'){
    const lab=item.type==='label';
    return{keys:S.fpItem.keys,schema:'fpItem',title:String(item.name||item.text||item.entity||ctx.t(lab?'fp_label_n':'fp_marker_n',{n:target.idx+1})),icon:lab?'mdi:format-text':'mdi:map-marker',type:ctx.t(lab?'fp_label':'fp_marker'),rest:'object',fn:'info',crumb:[place,ctx.t('ol_onplan')],
      groups:[['main',['type','entity','attribute','name','icon','text']],['fp_shows',['show_state','prefix','suffix','decimals','active_state','color','size']],['fp_actions',['tap_action','hold_action']],['fp_geom',['at']]]};
  }
  if(target.kind==='fpdoor'){
    const win=item.type==='window';
    return{keys:S.fpOpening.keys,schema:'fpOpening',title:ctx.t(win?'fp_window_n':'fp_door_n',{n:target.n||target.idx+1}),icon:win?'mdi:window-closed-variant':'mdi:door',type:ctx.t(win?'t_fpwindow':'t_fpdoor'),rest:'object',fn:'ctl',crumb:[place,ctx.t('ol_onplan')],
      groups:[['main',['type','width','at']],['fp_shows',win?['entity','cover','blind_type','invert']:['entity','mirror','outward']],['fp_actions',['tap_action','hold_action']]]};
  }
  if(RS_SUBS[target.kind]){
    const D=RS_SUBS[target.kind];
    if(target.kind==='ovpage'){
      const g=D.groups.filter(function(x){return!target.part||x[0]===target.part;}),P=RS_OV_ROW[target.part]||{};
      return{keys:(S[D.schema]||{keys:{}}).keys,schema:D.schema,title:ctx.t(target.part?'g_'+target.part:D.title),icon:P.icon||D.icon,type:target.part?ctx.t('ov_page'):'',rest:target.part?null:'object',fn:P.fn||D.fn,
        crumb:[place,ctx.t('ol_onpage_s')],desc:ctx.t('d_'+(target.part||'ovpage')),groups:g};
    }
    return{keys:(S[D.schema]||{keys:{}}).keys,schema:D.schema,title:ctx.t(D.title),icon:D.icon,type:'',rest:'object',fn:D.fn,
      crumb:D.owner==='room'&&place?[place,ctx.t('ol_around_s')]:[ctx.t('ol_card')],desc:ctx.t('d_'+target.kind),
      groups:D.groups,inheritedFrom:ctx.subInherited||null};
  }
  if(target.kind==='room'){
    const part=target.part||'main';
    const groups=part==='main'?(item.overview?[['main',['name','id','icon']]]:RS_ROOM_PARTS.main):RS_ROOM_PARTS[part];
    const row=RS_PART_ROW[part];
    return{keys:S.room.keys,title:part==='main'?String(item.name||item.id||''):ctx.t(row.title),icon:part==='main'?(item.overview?'mdi:view-dashboard-outline':'mdi:door'):row.icon,
      type:part==='main'?ctx.t(item.overview?'ov_page':'room'):'',rest:part==='main'?'room':null,fn:part==='main'?'nav':row.fn,
      crumb:part==='main'?[ctx.t('ol_pages')]:[place,ctx.t(part==='image'?'ol_onimg_s':'ol_around_s')],desc:ctx.t(part==='main'?(item.overview?'d_ovpage':'d_room'):'d_p_'+part),groups:groups};
  }
  if(target.kind==='card'){
    const keys=Object.assign({},S.room.keys,S.card.keys);
    const multi=Array.isArray(ctx.work.rooms)&&ctx.work.rooms.length>0;
    const part=target.part||'main';
    if(RS_CARD_PARTS[part]){
      const row=RS_PART_ROW[part];
      let groups=RS_CARD_PARTS[part];
      if(part==='behaviour'&&!multi)groups=groups.filter(function(g){return g[0]!=='presence'&&g[0]!=='idle';});
      if(part==='ha'&&item.test_mode===undefined)groups=[['ha',['card_id','grid_options','view_layout','card_mod']]];
      return{keys:keys,title:ctx.t(row.title),icon:row.icon,type:'',rest:null,fn:row.fn,crumb:[ctx.t('ol_card')],desc:ctx.t('d_p_'+part),groups:groups};
    }
    if(part!=='main'){ // a room part on a single-room card or in Global
      const row=RS_PART_ROW[part];
      return{keys:keys,title:ctx.t(row.title),icon:row.icon,type:'',rest:null,fn:row.fn,crumb:[place,ctx.t(part==='image'?'ol_onimg_s':'ol_around_s')].filter(Boolean),desc:ctx.t('d_p_'+part),groups:RS_ROOM_PARTS[part]};
    }
    // nothing selected: the photo of a single-room card, or what every room gets (Global)
    return{keys:keys,title:ctx.t(ctx.global?'all_rooms':'card_form'),icon:ctx.global?'mdi:home-group':'mdi:image-outline',type:'',rest:null,fn:ctx.global?'tech':'nav',
      crumb:ctx.global?[ctx.t('ol_card')]:[],desc:ctx.t(ctx.global?'d_global':'d_card'),groups:[['photo',['base_image','base_camera','camera_refresh']]]};
  }
  if(target.kind==='section'){
    // 8.16.3: a panel for one part of the home, a card, or tiles; what it is already leaves the others out
    const con=rsSecKeys(item);
    return{keys:S.section.keys,lschema:'section',title:String(item.title||item.id),icon:item.icon&&/^mdi:/.test(item.icon)?item.icon:'mdi:view-dashboard-outline',type:ctx.t('t_section'),idRow:true,rest:'object',fn:'info',
      crumb:[ctx.t('ol_card'),ctx.t('p_sections')],desc:ctx.t('d_section'),groups:[
      ['main',['title','icon','subtitle']],['panel',['placement','placement_portrait','size','columns','badge','backdrop']],
      ['content',con],['visibility',['visible_template']]]};
  }
  return null;
}
// 8.7.2: whose position is whose — room_entity.by_user, a row for each Home Assistant user. Every device somebody is
// signed in on follows their sensor, so a laptop shows where their phone is. browser_mod's IDs come and go with the
// browser's storage; they are only for a device that differs from its user (by_browser wins over by_user), folded
// away until one is set. The list of users is for admins; anyone else gets themselves and the names already set.
let RS_USERS=null; // null: not asked · a promise · the names
function rsUsers(hass){
  if(RS_USERS)return RS_USERS;
  if(!hass||typeof hass.callWS!=='function'||!(hass.user&&hass.user.is_admin))return[];
  let p;try{p=Promise.resolve(hass.callWS({type:'config/auth/list'}));}catch(_){return[];}
  RS_USERS=p.then(function(l){RS_USERS=(Array.isArray(l)?l:[]).filter(function(u){return u&&u.name&&!u.system_generated&&u.is_active!==false;}).map(function(u){return String(u.name);});return RS_USERS;},function(){RS_USERS=null;return[];});
  return RS_USERS;
}
// room_entity with one entry of by_user / by_browser set or taken out; a lone default goes back to the plain entity
function rsPresenceSet(re,map,key,v){
  const n=re&&typeof re==='object'?JSON.parse(JSON.stringify(re)):(re?{default:re}:{});
  const m=n[map]=n[map]&&typeof n[map]==='object'?n[map]:{},lc=String(key).toLowerCase();
  const old=Object.keys(m).filter(function(k){return map==='by_user'?k.toLowerCase()===lc:k===key;});
  if(v)m[old[0]||key]=v;else old.forEach(function(k){delete m[k];});
  if(!Object.keys(m).length)delete n[map];
  const ks=Object.keys(n);
  return ks.length?(ks.length===1&&n.default?n.default:n):undefined;
}
// follow_wait / follow_hold (8.9.0): seconds for a phone and for landscape, always side by side — the two are rarely the same
function rsFollowSecs(ctx,key,item){
  const ov=item.follow_mode==='overview',tx=rsFieldText(ctx,ov&&key==='follow_hold'?'follow_hold_ov':key),box=rsFieldBox(tx.l,key,true),v=item[key];
  const cur=v&&typeof v==='object'?Object.assign({},v):(v===undefined||v===null||v===''?{}:{portrait:v,landscape:v});
  box.appendChild(rsEl('div',{class:'pf-hint',text:tx.h}));
  ['portrait','landscape'].forEach(function(p){
    const d={follow_mode:item.follow_mode},w=rsSimpleWidget(ctx,'num',cur[p],function(x){
      if(x===undefined)delete cur[p];else cur[p]=Math.max(0,Number(x)||0);
      ctx.set(key,Object.keys(cur).length?Object.assign({},cur):undefined);
    },{dflt:ctx.I.rocFollowMs(d,key.slice(7),p)/1000});
    w.min='0';w.setAttribute('aria-label',tx.l+' – '+ctx.t('fw_'+p));
    box.appendChild(rsEl('div',{class:'pf-prof pf-fw'},[rsEl('span',{class:'pf-tag',text:ctx.t('fw_'+p)}),w]));
  });
  return ctx.pin(box,key,false);
}
function rsPresenceMap(ctx,item){
  const DOM=['sensor','input_select','device_tracker','person'];let re=item.room_entity;const obj=re&&typeof re==='object'?re:{};
  const bu=obj.by_user&&typeof obj.by_user==='object'?obj.by_user:{},bb=obj.by_browser&&typeof obj.by_browser==='object'?obj.by_browser:{};
  const me=String((ctx.hass&&ctx.hass.user&&ctx.hass.user.name)||''),box=rsFieldBox(ctx.t('pu_title'),'_users',true),list=rsEl('div',{class:'pf-users'});
  // the form is built again after a change (the field above shows the same key); the cursor stays with its user
  const put=function(map,key,v){
    re=rsPresenceSet(re,map,key,v);ctx.set('room_entity',re,map+'.'+key);
    setTimeout(function(){
      if(!box.isConnected)return;
      const root=box.getRootNode(),a=root.activeElement,r=a&&box.contains(a)&&a.closest('[data-user]'),n=r&&r.getAttribute('data-user');
      ctx.rerender();
      const to=n&&Array.prototype.slice.call(root.querySelectorAll('.pf-users [data-user]')).find(function(x){return x.getAttribute('data-user')===n;}),inp=to&&to.querySelector('input');
      if(inp)inp.focus({preventScroll:true});
    },0);
  };
  const fill=function(names){
    const seen={},rows=[],known={};names.forEach(function(n){known[n.toLowerCase()]=1;});
    [me].concat(names,Object.keys(bu)).forEach(function(n){const l=n.toLowerCase();if(n&&!seen[l]){seen[l]=1;rows.push(n);}});
    list.textContent='';
    rows.forEach(function(n){
      const l=n.toLowerCase(),k=Object.keys(bu).find(function(x){return x.toLowerCase()===l;}),row=rsEl('div',{class:'pf-sub2','data-user':n});
      row.appendChild(rsEl('label',{class:'pf-l',text:n+(n===me?' · '+ctx.t('pu_you'):'')}));
      row.appendChild(rsEntityInput(ctx,k?bu[k]:'',DOM,function(v){put('by_user',n,v);},'sensor.phone_area'));
      if(names.length&&!known[l]&&n!==me)row.appendChild(rsEl('div',{class:'pf-sub warn',text:ctx.t('pu_gone')}));
      list.appendChild(row);
    });
  };
  const u=rsUsers(ctx.hass);
  fill(Array.isArray(u)?u:[]);
  if(!Array.isArray(u))u.then(function(l){if(!list.contains(list.getRootNode().activeElement))fill(l);});
  box.appendChild(list);
  box.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('pu_hint')}));
  // the exception: this very device
  const bm=typeof window!=='undefined'&&window.browser_mod,id=bm&&(bm.browserID||bm.browser_id),nb=Object.keys(bb).length;
  if(id||nb){
    const d=rsEl('details',{class:'pf-bm'});if(nb||ctx.open.has('n:_bm'))d.open=true;
    d.addEventListener('toggle',function(){if(d.open)ctx.open.add('n:_bm');else ctx.open.delete('n:_bm');});
    d.appendChild(rsEl('summary',{text:ctx.t('bm_sum')+(nb?' ('+nb+')':'')}));
    if(id){
      const f=rsFieldBox(ctx.t('bm_this',{id:id}),'_bm',true);
      f.appendChild(rsEntityInput(ctx,bb[id]||'',DOM,function(v){put('by_browser',id,v);}));
      d.appendChild(f);
    }
    d.appendChild(rsEl('div',{class:'pf-hint',text:ctx.t('bm_hint')}));
    box.appendChild(d);
  }
  return box;
}
// ---- 8.0.0-beta.2: the heating strategy sets itself up (HEATING_STRATEGY_PLAN.md, decision 16) ----
// One button finds or creates what the strategy needs — the journal calendar (local_calendar
// config flow) and the flow-temperature helper (input_number), both named in the user's language —
// sets the helper to the value given, writes the baseline into the journal and fills
// heating.strategy. An existing calendar / helper of that name, or one already in the config, is
// reused, so running it twice never makes duplicates. Admins only (Home Assistant refuses others).
const RS_ST_PFX='roc-heating:';
function rsStName(lang,k,room){const cs=lang==='cs';if(k==='fm')return room+(cs?' – průtok':' – flow');return k==='cal'?(cs?'Topení – deník':'Heating journal'):(cs?'Kotel – výstupní teplota':'Heater flow temperature');}
function rsStFind(h,dom,name){const S=(h&&h.states)||{};return Object.keys(S).find(function(id){return id.indexOf(dom+'.')===0&&S[id]&&S[id].attributes&&S[id].attributes.friendly_name===name;})||'';}
function rsStWait(ctx,fn,ms){const t0=Date.now();return new Promise(function(res){(function poll(){const v=fn(ctx.hass||{});if(v||Date.now()-t0>(ms||10000))res(v||'');else setTimeout(poll,250);})();});}
function rsStLocal(t){const d=new Date(t),p=function(x){return(x<10?'0':'')+x;};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());}
async function rsStCreate(ctx,item,opt){
  const h=ctx.hass,lang=ctx.lang,S=Object.assign({},item.strategy&&typeof item.strategy==='object'?item.strategy:{});
  const has=function(e){return!!(e&&ctx.hass&&ctx.hass.states&&ctx.hass.states[e]);};
  // 1. the journal: a local calendar
  let J=has(S.journal)?S.journal:rsStFind(h,'calendar',rsStName(lang,'cal')),newJ=false;
  if(!J){
    let r=await h.callApi('POST','config/config_entries/flow',{handler:'local_calendar',show_advanced_options:false});
    if(r&&r.type==='form')r=await h.callApi('POST','config/config_entries/flow/'+r.flow_id,{calendar_name:rsStName(lang,'cal')});
    if(!r||r.type!=='create_entry')throw new Error(ctx.t('st_err_cal'));
    J=await rsStWait(ctx,function(hh){return rsStFind(hh,'calendar',rsStName(lang,'cal'));});
    if(!J)throw new Error(ctx.t('st_err_cal'));
    newJ=true;
  }
  // 2. the flow temperature: a smart heater's entity, or a helper set by hand
  let F=opt.entity||'',newF=false;
  if(!F){
    F=has(S.flow)&&/^input_number\./.test(S.flow)?S.flow:rsStFind(h,'input_number',rsStName(lang,'flow'));
    if(!F){
      const it=await h.callWS({type:'input_number/create',name:rsStName(lang,'flow'),min:20,max:60,step:0.5,mode:'box',unit_of_measurement:'°C',icon:'mdi:thermometer-water'});
      F='input_number.'+(it&&it.id);newF=true;
      await rsStWait(ctx,function(hh){return hh.states&&hh.states[F]?F:'';});
    }
    if(isFinite(opt.flow))await h.callService('input_number','set_value',{entity_id:F,value:opt.flow});
  }
  // 3. the baseline: the first journal entry
  const fv=isFinite(opt.flow)?opt.flow:(F&&ctx.hass.states[F]?parseFloat(ctx.hass.states[F].state):NaN);
  if(isFinite(fv)&&(newJ||newF||S.flow!==F)){
    const t=Date.now();
    await h.callService('calendar','create_event',{entity_id:J,summary:ctx.t('st_j_base',{v:String(fv).replace('.',lang==='cs'?',':'.')}),
      description:RS_ST_PFX+JSON.stringify({v:1,type:'heater',flow:fv,baseline:true}),start_date_time:rsStLocal(t),end_date_time:rsStLocal(t+60000)});
  }
  // 4. 8.0.0-beta.3: a flowmeter helper per loop ticked (l/min), and its reading as the baseline
  const rooms=Array.isArray(S.rooms)?S.rooms.map(function(r){return r&&typeof r==='object'?Object.assign({},r):{climate:String(r)};}):[];
  for(const fm of (opt.flowmeters||[])){
    if(!fm.on||!fm.climate)continue;
    let ent=rooms.find(function(r){return r.climate===fm.climate;});
    if(!ent){ent={climate:fm.climate};rooms.push(ent);}
    let M=has(ent.flowmeter)?ent.flowmeter:rsStFind(ctx.hass,'input_number',rsStName(lang,'fm',fm.name)),newM=false;
    if(!M){
      const it=await h.callWS({type:'input_number/create',name:rsStName(lang,'fm',fm.name),min:0,max:20,step:0.1,mode:'box',unit_of_measurement:'l/min',icon:'mdi:waves-arrow-right'});
      M='input_number.'+(it&&it.id);newM=true;
      await rsStWait(ctx,function(hh){return hh.states&&hh.states[M]?M:'';});
    }
    ent.flowmeter=M;
    if(isFinite(fm.value)){
      await h.callService('input_number','set_value',{entity_id:M,value:fm.value});
      if(newM){const t=Date.now();await h.callService('calendar','create_event',{entity_id:J,summary:ctx.t('st_j_fm',{r:fm.name,v:String(fm.value).replace('.',lang==='cs'?',':'.')}),
        description:RS_ST_PFX+JSON.stringify({v:1,type:'manifold',room:fm.climate,flow_lmin:fm.value,baseline:true}),start_date_time:rsStLocal(t),end_date_time:rsStLocal(t+60000)});}
    }
  }
  S.journal=J;S.flow=F;
  if(opt.energy)S.energy=opt.energy;else if(opt.energy==='')delete S.energy;
  if(opt.forecast)S.forecast=opt.forecast;else if(opt.forecast==='')delete S.forecast;
  if(rooms.length)S.rooms=rooms;
  ctx.set('strategy',S);
}
// ---- the new overview (8.4.0) -------------------------------------------------------------------
const RS_OVROW_ALL=['type','name','text','icon','color','show','visible','tap_action','hold_action','double_tap_action','picture','task'];
const RS_OVROW_KEYS={entity:['entity','active_state','chart'],heating:[],hot_water:['chart','entity','active_entity','ready'],tariff:['chart','entity','high_state','low_ends','high_ends','schedule'],appliances:['chart','entities'],vacuums:['chart','overdue_days','entities'],dehumidifiers:['section'],battery:['below','entities','exclude'],updates:['exclude']};
// a card or a pill that only shows the weather — the page's own weather takes its place
function rsOvIsWx(x){const c=x&&(x.card||x),p=x&&x.pill;return!!((p&&/^weather\./.test(String(p.entity||'')))||(c&&typeof c.type==='string'&&/weather/.test(c.type)));}
// today's overview → the new one (pure): whole photos with the labels under them, the weather, the
// status rows Home Assistant has something for, launchers with names. What is not replaced stays.
function rsOvModern(work,hass,ov){
  const S=(hass&&hass.states)||{},ids=Object.keys(S),o=ov&&typeof ov==='object'?JSON.parse(rsJ(ov)):{};
  const find=function(re){return ids.filter(function(x){return re.test(x);}).sort();};
  const used=(rsJ(o).match(/weather\.[a-z0-9_]+/g)||[]).filter(function(x){return S[x];}),wx=used[0]||find(/^weather\./)[0];
  if(wx&&o.weather===undefined)o.weather={entity:wx};
  if(o.status===undefined){
    const rows=[],H=work&&work.heating&&typeof work.heating==='object'?work.heating:{},R=work&&Array.isArray(work.rooms)?work.rooms:[];
    const plan=R.some(function(r){return r&&r.floorplan&&typeof r.floorplan==='object'&&(r.floorplan.rooms||[]).some(function(q){return q&&q.climate;});});
    if((Array.isArray(H.rooms)&&H.rooms.length)||plan)rows.push('heating');
    if(typeof H.water_heater==='string'||(H.water_heater!==false&&find(/^water_heater\./).length===1))rows.push('hot_water');
    if(H.tariff)rows.push('tariff');
    // Home Connect and alike: <appliance>_operation_state with the time left beside it
    const ap=find(/^sensor\..+_operation_state$/).map(function(x){
      const b=x.replace(/_operation_state$/,''),e={entity:x,name:String((S[x].attributes&&S[x].attributes.friendly_name)||x).replace(/\s*operation[ _]state$/i,''),active_state:'run'},l=[b+'_remaining_program_time',b+'_program_finish_time'].find(function(q){return S[q];});
      if(l)e.remaining=l;return e;});
    if(ap.length)rows.push({type:'appliances',entities:ap});
    if(find(/^vacuum\./).length)rows.push('vacuums');
    if(ids.some(function(x){return S[x].attributes&&S[x].attributes.device_class==='battery';}))rows.push('battery');
    if(find(/^update\./).length)rows.push('updates');
    if(rows.length)o.status={rows:rows};
  }
  const g=Object.assign({},o.grid&&typeof o.grid==='object'?o.grid:{});
  ['columns','style','fill','min_height','aspect_ratio'].forEach(function(k){delete g[k];});
  g.photo='whole';if(g.labels===undefined)g.labels='under';o.grid=g;
  if(o.header&&typeof o.header==='object'&&Array.isArray(o.header.items)){
    o.header.items=o.header.items.filter(function(x){return!(x&&x.nav_cards)&&!rsOvIsWx(x);});
    if(!o.header.items.length)delete o.header;
  }
  ['left','right'].forEach(function(k){
    const d=o[k];if(!d||typeof d!=='object')return;
    if(Array.isArray(d.cards))d.cards=d.cards.filter(function(x){return!rsOvIsWx(x);});
    if(!d.cards||!d.cards.length)delete o[k];else if(k==='left')delete d.width;
  });
  if(o.dock&&typeof o.dock==='object'){
    const d=Object.assign({},o.dock,{place:'side',labels:true});
    if(Array.isArray(d.lenses)&&o.status&&(o.status.rows||[]).some(function(r){return r==='heating'||(r&&r.type==='heating');}))d.lenses=d.lenses.filter(function(l){return l!=='heating';}); // its row opens the same panel
    if(d.lenses&&!d.lenses.length)delete d.lenses;
    o.dock=d;
  }
  return o;
}
function rsOvSetup(ctx,item){
  if(item.grid&&item.grid.photo==='whole'&&(item.weather||item.status))return null;
  const box=rsEl('div',{class:'pf-field wide','data-key':'_ovnew'});
  box.appendChild(rsEl('div',{class:'pf-note',text:ctx.t('ovn_intro')}));
  box.appendChild(rsEl('div',null,[rsEl('button',{type:'button',class:'btn primary','data-act':'ov-new',onclick:function(){ctx.setRest(Object.keys(item),rsOvModern(ctx.work,ctx.hass,item));}},[rsIcon('mdi:auto-fix'),rsEl('span',{text:ctx.t('ovn_use')})])]));
  return box;
}
function rsStratSetup(ctx,item){
  const S=item.strategy&&typeof item.strategy==='object'?item.strategy:null,st=(ctx.hass&&ctx.hass.states)||{};
  const ok=!!(S&&S.journal&&st[S.journal]&&S.flow&&st[S.flow]);
  const box=rsEl('div',{class:'pf-field wide pf-strat','data-key':'_strategy'});
  if(ok){box.appendChild(rsEl('div',{class:'pf-note',text:ctx.t('st_ready',{j:S.journal,f:S.flow})}));
    box.appendChild(rsEl('div',null,[rsEl('button',{type:'button',class:'btn sm','data-act':'st-setup',onclick:function(){rsStratDialog(ctx,item);}},[rsIcon('mdi:waves-arrow-right'),rsEl('span',{text:ctx.t('st_more')})])]));
    return box;}
  box.appendChild(rsEl('div',{class:'pf-note',text:ctx.t(S?'st_broken':'st_intro')}));
  box.appendChild(rsEl('div',null,[rsEl('button',{type:'button',class:'btn primary','data-act':'st-setup',onclick:function(){rsStratDialog(ctx,item);}},[rsIcon('mdi:auto-fix'),rsEl('span',{text:ctx.t(S?'st_repair':'st_use')})])]));
  return box;
}
function rsStratDialog(ctx,item){
  const S=item.strategy&&typeof item.strategy==='object'?item.strategy:{},st=(ctx.hass&&ctx.hass.states)||{};
  const inp=rsEl('input',{type:'number',class:'pf-in',step:'0.5',min:'20',max:'90',inputmode:'decimal','data-st':'flow'});
  if(S.flow&&st[S.flow]&&isFinite(parseFloat(st[S.flow].state)))inp.value=String(parseFloat(st[S.flow].state));
  let ent=S.flow&&!/^input_number\./.test(S.flow)?S.flow:'';
  const f1=rsFieldBox(ctx.t('st_flow_now'),'_flow',true);f1.appendChild(inp);
  const f2=rsFieldBox(ctx.t('st_flow_ent'),'_flow_ent',true);f2.appendChild(rsEntityInput(ctx,ent,['sensor','number','water_heater'],function(v){ent=v;}));
  // 8.0.0-beta.3: the loops with a flowmeter on the manifold — a helper each (l/min)
  const st2=(ctx.hass&&ctx.hass.states)||{},have={};(Array.isArray(S.rooms)?S.rooms:[]).forEach(function(r){if(r&&r.climate&&r.flowmeter)have[r.climate]=r.flowmeter;});
  const hr=(Array.isArray(item.rooms)?item.rooms:[]).map(function(r){const c=r&&typeof r==='object'?r.climate:r;const st=st2[c];return c?{climate:String(c),name:(r&&r.name)||(st&&st.attributes&&st.attributes.friendly_name)||String(c)}:null;}).filter(Boolean);
  const fmRows=hr.map(function(r){
    const cb=rsEl('input',{type:'checkbox','data-st-fm':r.climate});if(have[r.climate])cb.checked=true;
    const v=rsEl('input',{type:'number',class:'pf-in',step:'0.1',min:'0',max:'20',inputmode:'decimal','data-st-fmv':r.climate,placeholder:'l/min'});
    if(have[r.climate]&&st2[have[r.climate]]&&isFinite(parseFloat(st2[have[r.climate]].state)))v.value=String(parseFloat(st2[have[r.climate]].state));
    v.addEventListener('input',function(){if(v.value!=='')cb.checked=true;});
    return{r:r,cb:cb,v:v,el:rsEl('div',{class:'pf-strat-fm'},[rsEl('label',null,[cb,rsEl('span',{text:r.name})]),v,rsEl('span',{class:'pf-sub',text:'l/min'})])};
  });
  const f3=hr.length?rsFieldBox(ctx.t('st_fm'),'_fm',true):null;
  if(f3){f3.appendChild(rsEl('div',{class:'pf-note',text:ctx.t('st_fm_x')}));fmRows.forEach(function(x){f3.appendChild(x.el);});}
  // 8.0.0-beta.4: the analysis — the heater's energy (the signature) and a forecast (the frost outlook)
  let en=typeof S.energy==='string'?S.energy:'',fc=typeof S.forecast==='string'?S.forecast:'';
  const f4=rsFieldBox(ctx.t('st_energy'),'_energy',true);f4.appendChild(rsEntityInput(ctx,en,['sensor'],function(v){en=v;}));
  const f5=rsFieldBox(ctx.t('st_fc'),'_forecast',true);f5.appendChild(rsEntityInput(ctx,fc,['weather'],function(v){fc=v;}));
  const msg=rsEl('div',{class:'pf-note','data-st':'msg'});
  let close=null;
  close=ctx.panel(ctx.t('st_title'),[ctx.t('st_body'),f1,f2,ctx.t('st_body2'),f3,ctx.t('st_body3'),f4,f5,msg],[
    {label:ctx.t('st_create'),cls:'primary',keep:true,id:'st-create',fn:function(btn){
      const v=parseFloat(String(inp.value).replace(',','.'));
      if(!ent&&!isFinite(v)){msg.textContent=ctx.t('st_need');return;}
      btn.disabled=true;msg.textContent=ctx.t('st_working');
      const fms=fmRows.map(function(x){return{climate:x.r.climate,name:x.r.name,on:x.cb.checked,value:parseFloat(String(x.v.value).replace(',','.'))};});
      rsStCreate(ctx,item,{flow:v,entity:ent,flowmeters:fms,energy:en,forecast:fc}).then(function(){if(close)close();},function(e){btn.disabled=false;msg.textContent=ctx.t('st_failed',{e:String((e&&(e.message||(e.body&&e.body.message)))||e)});});
    }},
    {label:ctx.t('cancel'),id:'cancel'}]);
}
function rsBuildProps(ctx,target){
  const root=rsEl('div',{class:'props'});
  const spec=rsFormSpec(ctx,target);
  if(!spec){root.appendChild(rsEl('div',{class:'pf-empty',text:ctx.t('props_empty')}));return root;}
  const item=ctx.item,schemaKeys=spec.keys;
  const prefix=ctx.path||'';
  const rel=function(p){return prefix?p.slice(prefix.length+1):p;};
  const under=function(p){return!prefix||p===prefix||p.indexOf(prefix+'.')===0||p.indexOf(prefix+'[')===0;};
  let findings=(ctx.findings||[]).filter(function(f){return under(f.path);});
  // pinned validation: a leaf field shows its own findings and those below it; a sub-form or a
  // list row (exact) only its own — its fields show the rest
  const pinned=[];
  const msgsFor=function(r,exact){return findings.filter(function(f){const x=rel(f.path);return x===r||(!exact&&(x.indexOf(r+'.')===0||x.indexOf(r+'[')===0));});};
  ctx.pin=function(box,r,exact){const fn=function(){return msgsFor(r,exact);};pinned.push([box,fn]);rsMsgs(box,fn());return box;};
  // 7.7.0: where you are (the outline's path, in the colour of what the thing does), what it is
  // in one sentence, and how far a change reaches
  root.classList.add('fn-'+(spec.fn||'tech'));
  const crumb=(spec.crumb||[]).filter(Boolean);
  if(crumb.length){
    const cb=rsEl('div',{class:'pf-crumb'});
    crumb.forEach(function(c,i){if(i)cb.appendChild(rsIcon('mdi:chevron-right'));cb.appendChild(rsEl('span',{class:i===crumb.length-1?'last':null,text:c}));});
    root.appendChild(cb);
  }
  const head=rsEl('div',{class:'pf-head'},[rsEl('span',{class:'pf-badge'},[rsIcon(spec.icon)]),rsEl('span',{class:'pf-tt'},[rsEl('span',{class:'pf-title',text:spec.title}),rsEl('span',{class:'pf-type',text:spec.type||''})])]);
  if(ctx.inherited)head.appendChild(rsEl('span',{class:'tag',text:ctx.t('inherited')}));
  const hb=rsEl('span',{class:'pf-hbtns'});
  const hbtn=function(icon,act,title,fn,dis){hb.appendChild(rsEl('button',{type:'button',class:'btn sm','data-act':act,title:title,'aria-label':title,disabled:dis?true:null,onclick:fn},[rsIcon(icon)]));};
  if(target.kind==='section'){
    hbtn('mdi:arrow-up','sec-up',ctx.t('move_up'),function(){ctx.sectionAct('up');},target.idx===0);
    hbtn('mdi:arrow-down','sec-down',ctx.t('move_down'),function(){ctx.sectionAct('down');},target.idx>=((ctx.work.sections||[]).length-1));
    hbtn('mdi:delete-outline','sec-del',ctx.t('sec_del'),function(){ctx.sectionAct('delete');});
  }
  head.appendChild(hb);
  root.appendChild(head);
  const scope=rsScope(ctx,target);
  if(spec.desc||scope){
    const dl=rsEl('div',{class:'pf-desc'});
    if(spec.desc&&spec.desc.indexOf('d_')!==0)dl.appendChild(rsEl('span',{text:spec.desc}));
    if(scope)dl.appendChild(rsEl('span',{class:'pf-scope sc-'+scope,title:ctx.t('scope_'+scope+'_hint')},[rsIcon(scope==='room'?'mdi:door':(scope==='all'?'mdi:home-group':'mdi:card-outline')),rsEl('span',{text:ctx.t('scope_'+scope)})]));
    if(dl.childNodes.length)root.appendChild(dl);
  }
  // a room without its own light controls (or tile) shows the ones every room gets (7.7.0)
  if(spec.inheritedFrom){
    root.appendChild(rsEl('div',{class:'pf-note pf-inh'},[rsEl('span',{text:ctx.t('sub_inherited')}),
      rsEl('span',{class:'pf-inh-b'},[rsEl('button',{type:'button',class:'btn sm','data-act':'sub-own',onclick:function(){ctx.ownSub(target.kind);}},[rsIcon('mdi:door'),rsEl('span',{text:ctx.t('sub_own')})]),
      rsEl('button',{type:'button',class:'btn sm','data-act':'go-global',onclick:function(){ctx.goGlobal(target.kind);}},[rsIcon('mdi:home-group'),rsEl('span',{text:ctx.t('sub_edit_all')})])])]));
  }
  if(ctx.multi>1)root.appendChild(rsEl('div',{class:'pf-note',text:ctx.t('props_multi',{n:ctx.multi,id:spec.title})}));
  // id: renaming keeps the selection (sections and groups take their references along)
  if(spec.idRow){
    const idBox=rsFieldBox('ID','id',false);
    const inp=rsEl('input',{type:'text',class:'pf-in',spellcheck:'false'});inp.value=String(item.id==null?'':item.id);
    inp.addEventListener('change',function(){const v=inp.value.trim();if(v&&v!==String(item.id))ctx.rename(v);else inp.value=String(item.id);});
    idBox.appendChild(inp);
    root.appendChild(rsEl('div',{class:'pf-grid pf-idrow'},[ctx.pin(idBox,'id',false)]));
  }
  // a section: the elements tagged into it, anywhere in the card
  if(target.kind==='section'&&ctx.members&&!RS_SEC_PANELS.concat('card').some(function(k){return item[k]!=null;})){
    const m=ctx.members(item.id);
    const mb=rsEl('div',{class:'pf-members'},[rsEl('span',{class:'pf-l',text:ctx.t('sec_members',{n:m.length})})]);
    m.forEach(function(x){mb.appendChild(rsEl('button',{type:'button',class:'pf-chip','data-member':x.type+':'+x.id,onclick:function(){ctx.select(x.type,x.id,x.room);}},[rsIcon(RS_TYPES[x.type].icon),rsEl('span',{text:x.id+(x.roomName?' · '+x.roomName:'')})]));});
    if(!m.length)mb.appendChild(rsEl('span',{class:'pf-sub',text:ctx.t('sec_members_none')}));
    root.appendChild(mb);
  }
  const shown=new Set(['id']);
  // 7.7.0: a form opens with its first group unfolded when none of its groups was open before
  const firstOpen=!spec.groups.some(function(g){return ctx.open.has(g[0]);});
  let opened=false;
  groups:
  for(const g of spec.groups){
    const keys=g[1].filter(function(k){return schemaKeys[k]&&!(schemaKeys[k].legacy&&item[k]===undefined)&&(target.type!=='blind'||rsBlindReads(item,k));});
    if(!keys.length)continue groups;
    if(keys.length===1)ctx.open.add('n:'+keys[0]); // 7.7.0: a group of one object opens it (no extra click)
    const sec=rsEl('details',{class:'pf-sec','data-sec':g[0]});
    if(ctx.open.has(g[0])||(firstOpen&&!opened))sec.open=true;
    opened=true;
    sec.addEventListener('toggle',function(){if(sec.open)ctx.open.add(g[0]);else ctx.open.delete(g[0]);});
    const nset=keys.filter(function(k){return item[k]!==undefined;}).length;
    if(g[0]==='calib')sec.classList.add('rare');
    sec.appendChild(rsEl('summary',null,[rsIcon(RS_GROUP_ICON[g[0]]||'mdi:folder-outline'),rsEl('span',{text:ctx.t('g_'+g[0])}),rsEl('span',{class:'n',text:nset?String(nset):''})]));
    const grid=rsEl('div',{class:'pf-grid'});
    if(g[0]==='hc_strategy'&&target.kind==='heating')grid.appendChild(rsStratSetup(ctx,item)); // 8.0.0-beta.2: one button sets it all up
    if(g[0]==='image')grid.appendChild(rsDaylightForm(ctx,item)); // 8.2.0
    if((g[0]==='ov_grid'||g[0]==='ov_status')&&target.kind==='ovpage'){const nb=rsOvSetup(ctx,item);if(nb)grid.appendChild(nb);} // 8.4.0
    keys.forEach(function(k){
      shown.add(k);
      if(target.kind==='card'&&(k==='follow_wait'||k==='follow_hold')){if(k==='follow_hold'||item.follow_mode==='overview'||item[k]!==undefined)grid.appendChild(rsFollowSecs(ctx,k,item));return;} // 8.9.0
      const inh=ctx.shared&&schemaKeys[k].room?ctx.shared[k]:undefined;
      grid.appendChild(rsKeyField(ctx,k,schemaKeys[k],item[k],function(v){ctx.set(k,v);if((k==='follow_mode'&&target.kind==='card')||k==='blind_type')setTimeout(ctx.rerender,0);},{depth:0,rel:k,item:item,inherit:item[k]===undefined?inh:undefined,schema:spec.schema,lschema:target.type==='blind'&&item.blind_type==='screen'?'blindScreen':spec.lschema}));
      if(k==='room_entity'&&target.kind==='card')grid.appendChild(rsPresenceMap(ctx,item));
    });
    sec.appendChild(grid);
    root.appendChild(sec);
  }
  // keys the form does not list: elements — profile overrides and unknown keys; rooms, sections,
  // the nav — keys the schema does not know. YAML, kept exactly as they are (KEEP)
  const rest={};
  if(spec.rest)Object.keys(item).forEach(function(k){
    if(shown.has(k))return;
    if(spec.rest==='element'||!schemaKeys[k])rest[k]=item[k];
  });
  const nrest=Object.keys(rest).length;
  if(spec.rest==='element'||nrest){
    const roomish=spec.rest!=='element';
    const adv=rsEl('details',{class:'pf-sec','data-sec':'advanced'});
    if(ctx.open.has('advanced'))adv.open=true;
    adv.addEventListener('toggle',function(){if(adv.open)ctx.open.add('advanced');else ctx.open.delete('advanced');});
    adv.classList.add('rare');
    adv.appendChild(rsEl('summary',null,[rsIcon('mdi:code-braces'),rsEl('span',{text:ctx.t(roomish?'g_room_more':'g_advanced')}),rsEl('span',{class:'n',text:nrest?String(nrest):''})]));
    const ab=rsEl('div',{class:'pf-grid'});
    const advBox=rsFieldBox(ctx.t(roomish?'adv_room_hint':'adv_hint'),'_rest',true);
    advBox.appendChild(rsYamlWidget(ctx,nrest?rest:undefined,function(v){if(v===undefined)v={};if(!rsIsObj(v))return;ctx.setRest(Object.keys(rest),v);},4));
    pinned.push([advBox,function(){return findings.filter(function(f){const r=rel(f.path).split(/[.[]/)[0];return Object.prototype.hasOwnProperty.call(rest,r);});}]);
    rsMsgs(advBox,pinned[pinned.length-1][1]());
    ab.appendChild(advBox);adv.appendChild(ab);
    root.appendChild(adv);
  }
  if(target.kind==='room'&&!target.part)root.appendChild(rsEl('div',{class:'pf-note',text:ctx.t('room_more_hint')}));
  root._rsRefresh=function(all){
    findings=(all||[]).filter(function(f){return under(f.path);});
    pinned.forEach(function(p){rsMsgs(p[0],p[1]());});
    rsMarkNests(root);
  };
  return root;
}
// a collapsed section / sub-form / list row says when something inside it has a problem
function rsMarkNests(root){
  root.querySelectorAll('details.pf-nest,details.pf-sec').forEach(function(d){
    const e=!!d.querySelector('.pf-msg.v.error');
    d.classList.toggle('has-err',e);d.classList.toggle('has-warn',!e&&!!d.querySelector('.pf-msg.v.warn'));
  });
}

// ---- 8.0.1: the room strip's Position moves it in the layout ----------------------------------
// Since v4 the layout grid places the strip; `nav.position` alone only turned it (left / right =
// a column of thumbnails). So in the studio *bottom* changed nothing and *left* / *right* stood a
// tall column in the top row. Now a change of Position also moves the strip in every layout
// profile that has it: its own row or column (one nothing else shares) is taken out, a new one is
// added at that edge — a row spanning every column (top / bottom), or an `auto` column spanning
// every row (left / right). The other regions keep their places, renumbered; percent columns
// become `fr` when a column is added or removed, so the widths still add up.
function rsLn(v){const p=String(v==null?1:v).split('/');const s=parseInt(p[0],10)||1;return[s,p.length>1?(parseInt(p[1],10)||s+1):s+1];}
function rsLnStr(a,b){return b-a===1?a:(a+'/'+b);}
function rsNavMove(lp,pos){
  if(!lp||typeof lp!=='object'||!lp.place||!lp.place.nav||!Array.isArray(lp.rows)||!lp.rows.length)return false;
  const rows=lp.rows.slice();
  let cols=Array.isArray(lp.columns)&&lp.columns.length?lp.columns.slice():null;
  const nC=function(){return cols?cols.length:1;};
  const nav=lp.place.nav;
  const others=Object.keys(lp.place).filter(function(k){return k!=='nav'&&lp.place[k]&&typeof lp.place[k]==='object';});
  // a region placed without a row is left to the grid (auto): it is not renumbered

  const span=function(k,axis){const pl=lp.place[k];return rsLn(axis==='row'?pl.row:(pl.col!=null?pl.col:1));};
  const set=function(k,axis,a,b){if(axis==='row'&&lp.place[k].row==null)return;lp.place[k][axis]=rsLnStr(a,b);};
  const nr=rsLn(nav.row),nc=rsLn(nav.col!=null?nav.col:1);
  const shares=function(axis,i){return others.some(function(k){if(axis==='row'&&lp.place[k].row==null)return false;const s=span(k,axis);return s[0]<=i&&i<s[1];});};
  const frCols=function(){if(cols)cols=cols.map(function(v){return typeof v==='number'?v+'fr':(v==='100%'?'1fr':v);});};
  let size='auto';
  // take out the strip's own track
  if(nr[1]-nr[0]===1&&nc[0]===1&&nc[1]===nC()+1&&!shares('row',nr[0])&&rows.length>1){
    size=rows[nr[0]-1];rows.splice(nr[0]-1,1);
    others.forEach(function(k){const s=span(k,'row');let a=s[0],b=s[1];if(a>nr[0])a--;if(b>nr[0])b--;set(k,'row',a,b);});
  }else if(cols&&nc[1]-nc[0]===1&&nr[0]===1&&nr[1]===rows.length+1&&!shares('col',nc[0])&&cols.length>1){
    cols.splice(nc[0]-1,1);frCols();
    others.forEach(function(k){const s=span(k,'col');let a=s[0],b=s[1];if(a>nc[0])a--;if(b>nc[0])b--;set(k,'col',a,b);});
  }
  // percent rows (layouts the card generated from a v3 config) must still add up to 100 %: a row
  // taken out gives its share to the largest row, a new one takes 8 % from it
  const pct=rows.length&&rows.every(function(v){return typeof v==='number';});
  const big=function(){let m=0;rows.forEach(function(v,i){if(v>rows[m])m=i;});return m;};
  const n=Object.assign({},nav);
  if(pct&&typeof size==='number'&&(pos==='left'||pos==='right')){rows[big()]+=size;}
  if(pct&&(pos==='top'||pos==='bottom')&&typeof size!=='number'){const m=big();size=Math.min(8,Math.max(0,rows[m]-20));rows[m]-=size;}
  if(pos==='left'||pos==='right'){
    if(!cols)cols=['1fr'];frCols();
    if(pos==='left'){cols.unshift('auto');others.forEach(function(k){const s=span(k,'col');set(k,'col',s[0]+1,s[1]+1);});n.col=1;}
    else{cols.push('auto');n.col=cols.length;}
    n.row=rsLnStr(1,rows.length+1);
  }else{
    if(pos==='bottom'){rows.push(size);n.row=rows.length;}
    else{rows.unshift(size);others.forEach(function(k){const s=span(k,'row');set(k,'row',s[0]+1,s[1]+1);});n.row=1;}
    if(nC()>1)n.col=rsLnStr(1,nC()+1);else delete n.col;
  }
  lp.rows=rows;lp.place.nav=n;
  // back to one column: no columns, no `col: 1` left behind
  if(cols&&cols.length===1){delete lp.columns;Object.keys(lp.place).forEach(function(k){const pl=lp.place[k];if(pl&&typeof pl==='object'&&String(pl.col)==='1')delete pl.col;});}
  else if(cols)lp.columns=cols;
  return true;
}
function rsNavPlace(c,pos){
  const L=c&&c.layout;if(!L||typeof L!=='object')return; // no layout yet: the card generates one from the position
  ['portrait','landscape'].forEach(function(p){if(L[p])rsNavMove(L[p],pos||'top');});
}
