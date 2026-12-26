// ---- Shared actions and the content check (v8.5.0) ----------------------------------------------
// The schema says whether the config is written right; this says whether it still fits the home:
// entities that are gone, devices silent for days, zones that do nothing, pictures that are missing
// or heavy, targets too small for a finger, the same popup written several times.
const RS_CC_SVC=['service','perform_action','action','type','icon','image','base_image','url','url_path','navigation_path','path','id','name','title','card_id'];
const RS_CC_DOM=['alarm_control_panel','automation','binary_sensor','button','calendar','camera','climate','counter','cover','date','datetime','device_tracker','event','fan','group','humidifier','input_boolean','input_button','input_datetime','input_number','input_select','input_text','lawn_mower','light','lock','media_player','number','person','plant','remote','scene','schedule','script','select','sensor','siren','sun','switch','text','time','timer','todo','update','vacuum','valve','wake_word','water_heater','weather','zone'];
const RS_CC_ID=/^([a-z_]+)\.([a-z0-9_]*[a-z0-9])$/;
const RS_CC_DAY=86400000,RS_CC_BIG=700*1024,RS_CC_MIN=32;
function rsCcEntity(s){const m=RS_CC_ID.exec(s);return!!m&&RS_CC_DOM.indexOf(m[1])>=0;}
// every entity the config names: {id: [path, …]} (embedded cards and templates included) (pure)
function rsCcRefs(cfg){
  const out={},add=function(id,path){const l=out[id]=out[id]||[];if(l.indexOf(path)<0)l.push(path);};
  (function walk(o,path,key){
    if(typeof o==='string'){
      if(/\{\{|\{%/.test(o)){
        let m;const q=/['"]([a-z_]+\.[a-z0-9_]+)['"]/g,d=/\bstates\.([a-z_]+\.[a-z0-9_]+)/g;
        while((m=q.exec(o)))if(rsCcEntity(m[1]))add(m[1],path);
        while((m=d.exec(o)))if(rsCcEntity(m[1]))add(m[1],path);
      }else if(RS_CC_SVC.indexOf(key)<0)o.split(/\s*,\s*/).forEach(function(x){if(rsCcEntity(x))add(x,path);});
      return;
    }
    if(Array.isArray(o)){o.forEach(function(x,i){walk(x,path+'['+i+']',key);});return;}
    if(o&&typeof o==='object')Object.keys(o).forEach(function(k){walk(o[k],path?path+'.'+k:k,k);});
  })(cfg,'','');
  return out;
}
// every picture: {url: [path, …]} (pure)
function rsCcImages(cfg){
  const out={};
  (function walk(o,path){
    if(typeof o==='string'){if(/^(\/(?!\/)|https?:\/\/)[^\s{}]+\.(png|jpe?g|webp|avif|gif|svg)(\?[^\s]*)?$/i.test(o)||/^\/api\/image\/serve\/[^/\s]+\/original$/.test(o))(out[o]=out[o]||[]).push(path);return;}
    if(Array.isArray(o)){o.forEach(function(x,i){walk(x,path+'['+i+']');});return;}
    if(o&&typeof o==='object')Object.keys(o).forEach(function(k){walk(o[k],path?path+'.'+k:k);});
  })(cfg,'');
  return out;
}
// ---- shared actions (pure) ----------------------------------------------------------------------
const RS_CC_ACT=['tap_action','hold_action','double_tap_action','then','else','do'];
function rsActWalk(cfg,fn){ // the card's own actions (not those inside embedded cards: their cards run them)
  (function walk(o,path,inAct){
    if(Array.isArray(o)){o.forEach(function(x,i){walk(x,path+'['+i+']',false);});return;}
    if(!rsIsObj(o))return;
    Object.keys(o).forEach(function(k){
      if(k==='card'||k==='content'||k==='data'||k==='service_data'||k==='browser_mod')return;
      const p=path?path+'.'+k:k,v=o[k],act=rsIsObj(v)&&(RS_CC_ACT.indexOf(k)>=0&&(v.action!==undefined||v.condition!==undefined));
      if(act&&fn(o,k,v,p)===false)return;
      walk(v,p,act);
    });
  })(cfg,'',false);
}
function rsActName(a){
  if(!rsIsObj(a))return'';
  if('condition'in a)return rsActName(a.then)||rsActName(a.else);
  if(a.title)return String(a.title);
  const p=rsNcPopup(a);
  if(p){
    if(a.data&&a.data.title)return String(a.data.title);
    let nm='';(function w(o){if(nm||!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(w);return;}if(typeof o.name==='string'&&o.name&&!/\{/.test(o.name)&&o.type){nm=o.name;return;}w(o.cards);w(o.card);})(p[0]);
    if(nm)return nm;
  }
  return String(a.perform_action||a.service||a.navigation_path||a.entity||a.url_path||a.action||'');
}
function rsActSlug(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40);}
// the action `act` becomes a shared one everywhere it is written the same → {cfg, id, n}
function rsShareAct(cfg,act,name){
  const c=JSON.parse(rsJ(cfg)),j=rsStable(act),l=Array.isArray(c.actions)?c.actions:(c.actions=[]);
  const have=l.find(function(x){return x&&rsStable(x.do)===j;}),nm=name||rsActName(act);
  const id=have?String(have.id):rsUniqueId(l,'action_',rsActSlug(nm)||null);
  let n=0;
  rsActWalk(c,function(o,k,v,p){
    if(/^actions\[\d+\]\.do$/.test(p))return true;
    if(rsStable(v)!==j)return true;
    o[k]={action:'shared',id:id};n++;return false;
  });
  if(!have)l.push({id:id,name:nm||id,do:JSON.parse(rsJ(act))});
  return{cfg:c,id:id,n:n};
}
// key order does not make two actions different
function rsStable(o){
  return JSON.stringify(o,function(k,v){if(!rsIsObj(v))return v;const s={};Object.keys(v).sort().forEach(function(x){s[x]=v[x];});return s;});
}
// the same longer action written more than once → [{act, paths, size}], the biggest saving first
function rsActDups(cfg){
  const by={};
  rsActWalk(cfg,function(o,k,v,p){
    if(/^actions\[\d+\]\.do$/.test(p))return true;
    const j=rsStable(v);if(j.length<200)return true;
    (by[j]=by[j]||{act:v,paths:[],size:j.length}).paths.push(p);return true;
  });
  const all=Object.keys(by).map(function(j){return by[j];}).filter(function(x){return x.paths.length>1;}).sort(function(a,b){return b.size-a.size;});
  // not the parts of one already listed
  return all.filter(function(x,i){return!all.slice(0,i).some(function(y){return x.paths.every(function(p){return y.paths.some(function(q){return p.indexOf(q+'.')===0;});});});})
    .sort(function(a,b){return b.size*(b.paths.length-1)-a.size*(a.paths.length-1);});
}
// how many places use a shared action
function rsActUses(cfg,id){let n=0;rsActWalk(cfg,function(o,k,v){if(v.action==='shared'&&String(v.id)===String(id))n++;return true;});return n;}
// a shared action got another id: its uses follow
function rsActRename(c,old,now){rsActWalk(c,function(o,k,v){if(v.action==='shared'&&String(v.id)===String(old))v.id=now;return true;});}

// ---- the check: what needs no measuring (pure) ---------------------------------------------------
// → [{cat, id | n, paths, days}]
function rsContentCheck(cfg,hass,now){
  const out=[],S=(hass&&hass.states)||{},E=(hass&&hass.entities)||{},refs=rsCcRefs(cfg);
  now=now||Date.now();
  if(Object.keys(S).length){
    // a device at rest often has a sensor or two unavailable (time left of a washer that stands):
    // only a device that is silent as a whole counts
    const byDev={};Object.keys(E).forEach(function(id){const d=E[id]&&E[id].device_id;if(d&&S[id])(byDev[d]=byDev[d]||[]).push(id);});
    const dead=function(id){return S[id].state==='unavailable';};
    const silent={};
    Object.keys(refs).sort().forEach(function(id){
      if(!S[id]){out.push({cat:'missing',id:id,paths:refs[id]});return;}
      if(!dead(id))return;
      const t=Date.parse(S[id].last_changed||''),d=E[id]&&E[id].device_id;
      if(!(now-t>RS_CC_DAY))return;
      if(d&&byDev[d]&&!byDev[d].every(dead))return;
      const k=d||id;
      if(silent[k]){silent[k].paths=silent[k].paths.concat(refs[id].filter(function(p){return silent[k].paths.indexOf(p)<0;}));silent[k].n++;silent[k].days=Math.max(silent[k].days,Math.floor((now-t)/RS_CC_DAY));return;}
      const dv=d&&hass.devices&&hass.devices[d];
      out.push(silent[k]={cat:'silent',id:id,name:(dv&&(dv.name_by_user||dv.name))||(S[id].attributes&&S[id].attributes.friendly_name)||id,paths:refs[id].slice(),days:Math.floor((now-t)/RS_CC_DAY),n:1});
    });
  }
  const idle=[],zones=function(o,p){(Array.isArray(o.zones)?o.zones:[]).forEach(function(z,i){
    if(!rsIsObj(z)||z.slider)return;
    if(!['tap_action','hold_action','double_tap_action'].some(function(k){return rsIsObj(z[k])&&z[k].action!=='none';}))idle.push({cat:'zone',id:String(z.id),paths:[p+'zones['+i+']']});
  });};
  zones(cfg,'');(Array.isArray(cfg.rooms)?cfg.rooms:[]).forEach(function(r,i){if(rsIsObj(r))zones(r,'rooms['+i+'].');});
  rsActDups(cfg).forEach(function(d){out.push({cat:'dup',id:rsActName(d.act),act:d.act,paths:d.paths,size:d.size});});
  return out.concat(idle);
}
// pictures: the ones that are not there, the heavy ones (asks the server for the header only)
function rsContentImages(cfg,fetcher){
  const I=rsCcImages(cfg),urls=Object.keys(I).filter(function(u){return u[0]==='/'||u.indexOf(location.origin+'/')===0;}),out=[];
  let k=0;const f=fetcher||function(u){return fetch(u,{method:'HEAD'});};
  const next=function(){
    if(k>=urls.length)return Promise.resolve();
    const u=urls[k++];
    return Promise.resolve().then(function(){return f(u);}).then(function(r){
      const n=parseInt(r.headers&&r.headers.get('content-length'),10);
      if(r.status===404)out.push({cat:'noimg',id:u,paths:I[u]});
      else if(r.ok&&n>RS_CC_BIG)out.push({cat:'bigimg',id:u,paths:I[u],size:n});
    }).catch(function(){}).then(next);
  };
  return Promise.all([next(),next(),next(),next()]).then(function(){return out.sort(function(a,b){return a.cat<b.cat?1:(a.cat>b.cat?-1:(b.size||0)-(a.size||0));});});
}
// touch targets on a phone: the rooms laid out in a hidden frame, only what can be tapped
async function rsContentTouch(st){
  const cfg=st._canvasCfg(),out=[],T=[['zones','data-z','zone'],['icons','data-ico','icon'],['badges','data-b','badge']];
  delete cfg.test_mode;
  // the canvas may stand on a landscape frame: the height as a phone has it
  const lh=st.work.layout&&st.work.layout.height;if(cfg.layout){if(lh==='fill')cfg.layout.height='container';else if(lh)cfg.layout.height=lh;else delete cfg.layout.height;}
  const slim=function(o){['overlays','glows','elements','cards_above','cards_below','blinds','weather_overlay'].forEach(function(k){delete o[k];});};
  slim(cfg);(cfg.rooms||[]).forEach(function(r){if(rsIsObj(r))slim(r);});
  if(rsIsObj(cfg.nav))cfg.nav=Object.assign({},cfg.nav,{cards:[],live:false});
  const host=rsEl('div',{style:'position:fixed;left:-9999px;top:0;width:412px;height:800px;overflow:hidden;visibility:hidden;pointer-events:none;'});
  const card=document.createElement('room-overlay-card');card._rocVp={w:412,h:800};card.style.cssText='display:block;height:100%;';
  const R=Array.isArray(cfg.rooms)?cfg.rooms:[null];
  try{
    host.appendChild(card);st._app.appendChild(host);
    for(let i=0;i<R.length;i++){
      const r=R[i];if(r&&(r.overview||r.floorplan||r.nav_hidden))continue;
      if(!card._hass){card.setConfig(st.I.clone(cfg));card.hass=st._canvasHass()||{states:{},language:'en'};}
      if(card._roomIdx!==i){card._roomIdx=i;card._rendered=false;card._render();}
      // a photo without aspect_ratio has a height only once it is here
      for(let k=0;k<20;k++){await new Promise(function(ok){setTimeout(ok,60);});const x=card.shadowRoot&&card.shadowRoot.querySelector('.content');if(!x||x.getBoundingClientRect().height>0)break;}
      const sr=card.shadowRoot;if(!sr)continue;
      const owner=[[r,'rooms['+i+'].'],[cfg,'']];
      T.forEach(function(t){
        const w=owner.find(function(x){return x[0]&&Array.isArray(x[0][t[0]]);});if(!w)return;
        w[0][t[0]].forEach(function(it,n){
          if(!rsIsObj(it)||it.slider||!(it.tap_action||it.hold_action||it.double_tap_action))return;
          const el=[...sr.querySelectorAll('.content ['+t[1]+']')].find(function(x){return x.getAttribute(t[1])===String(it.id);});if(!el)return;
          const b=el.getBoundingClientRect(),m=Math.min(b.width,b.height);
          if(m>0&&m<RS_CC_MIN&&!out.some(function(x){return x.paths[0]===w[1]+t[0]+'['+n+']';}))out.push({cat:'small',id:String(it.id),paths:[w[1]+t[0]+'['+n+']'],w:Math.round(b.width),h:Math.round(b.height)});
        });
      });
    }
  }finally{host.remove();}
  return out;
}

// ---- where a path is in the studio ---------------------------------------------------------------
const RS_CC_PART={overview_tile:'tile',light_controls:'lights',cards_above:'cards',cards_below:'cards',chips:'strip',nav_mini:'strip',base_image_conditions:'image',weather_overlay:'image',filter_conditions:'image',brightness_model:'image',tap_action:'image'};
const RS_CC_OV={grid:'ov_grid',weather:'ov_status',status:'ov_status',header:'ov_header',left:'ov_sides',right:'ov_sides',dock:'ov_dock',signals:'ov_dock'};
function rsCcSplit(path){return String(path).replace(/\[(\d+)\]/g,'.$1').split('.').filter(Boolean);}
// → {room, type+id | card+id, rel, label} (pure but for the names)
function rsCcPlace(st,path){
  const w=st.work,p=rsCcSplit(path),o={room:-1,rel:'',label:''};
  let base=w,i=0;
  if(p[0]==='rooms'){o.room=+p[1];base=(w.rooms||[])[o.room]||{};i=2;o.label=String(base.name||base.id||'');}
  const k=p[i],T=Object.keys(RS_TYPES).find(function(t){return RS_TYPES[t].key===k;});
  const rel=function(from){let s='';p.slice(from).forEach(function(x){s+=/^\d+$/.test(x)?'['+x+']':(s?'.':'')+x;});return s;};
  const add=function(x){if(x)o.label+=(o.label?' · ':'')+x;};
  if(k===undefined)return o;
  if(T&&p[i+1]!==undefined&&Array.isArray(base[k])&&base[k][+p[i+1]]){o.type=T;o.id=String(base[k][+p[i+1]].id);o.rel=rel(i+2);add(o.id);return o;}
  if(k==='sections'&&o.room<0&&(w.sections||[])[+p[i+1]]){const s=w.sections[+p[i+1]];o.card='section';o.id=String(s.id);o.rel=rel(i+2);add(String(s.title||s.id));return o;}
  if(k==='actions'&&o.room<0){const a=(w.actions||[])[+p[i+1]];o.card='actions';o.rel=rel(i);add(st.t('p_actions')+(a?': '+(a.name||a.id):''));return o;}
  if(k==='overview'){o.card='ovpage';o.id=RS_CC_OV[p[i+1]]||'ov_look';o.rel=rel(i+1);add(st.t('g_'+o.id));return o;}
  if(k==='floorplan'){o.fp=true;add(st.t('fp_page'));return o;}
  if(k==='nav'||k==='heating'){o.card=k;o.rel=rel(i+1);add(st.t(k==='nav'?'nav_form':'hc_form'));return o;}
  if(RS_CC_PART[k]){o.card=RS_CC_PART[k];o.rel=rel(k==='light_controls'||k==='overview_tile'?i+1:i);add(st.t(k==='overview_tile'?'tile_form':(k==='light_controls'?'lc_form':'p_'+o.card)));return o;}
  if(k==='idle_return'||k==='idle_room'||k==='room_entity'){o.card='behaviour';add(st.t('p_behaviour'));return o;}
  if(k==='layout'){o.card='layout';add(st.t('p_layout'));return o;}
  add(k);return o;
}
function rsCcGo(st,path){
  const o=rsCcPlace(st,path),multi=st._rooms().length>0;
  // the parts of the form on the way to the key stand open
  let r='';o.rel.replace(/\[\d+\]|[^.[\]]+/g,function(x){r+=x[0]==='['?x:(r?'.':'')+x;st._propsOpen.add('n:'+r);return'';});
  st.sel=null;st.multi=[];st.cardSel=null;
  if(multi)st._setRoom(o.room>=0?o.room:st.roomIdx,o.room<0&&!!o.type,'outline');
  if(o.type)st._select(o.type,o.id,'outline');
  else if(o.card)st.selectCard(o.card,o.id);
  st._syncProps(true);
}
// ---- the panel -----------------------------------------------------------------------------------
const RS_CC_CATS=['missing','silent','noimg','dup','zone','small','bigimg'];
function rsCcText(st,f){
  const kb=function(n){return n>=1048576?(n/1048576).toFixed(1).replace('.',(st.hass&&String(st.hass.language).slice(0,2)==='cs')?',':'.')+' MB':Math.round(n/1024)+' kB';};
  if(f.cat==='silent')return{t:f.name,s:st.t('cc_silent_x',{d:f.days,n:f.n})};
  if(f.cat==='dup')return{t:f.id,s:st.t('cc_dup_x',{n:f.paths.length,s:kb(f.size*(f.paths.length-1))})};
  if(f.cat==='small')return{t:f.id,s:f.w+' × '+f.h+' px'};
  if(f.cat==='bigimg')return{t:/^\/api\/image\//.test(f.id)?st.t('pic_store'):decodeURIComponent(f.id.split('/').pop()),s:kb(f.size)};
  if(f.cat==='noimg')return{t:f.id,s:''};
  return{t:f.id,s:''};
}
function rsCcList(st,box,list,close){
  const head=function(txt,hint){box.appendChild(rsEl('h3',{class:'cc-h',text:txt}));if(hint)box.appendChild(rsEl('p',{class:'cc-x',text:hint}));};
  RS_CC_CATS.forEach(function(cat){
    const L=list.filter(function(f){return f.cat===cat;});if(!L.length)return;
    head(st.t('cc_'+cat)+' ('+L.length+')',st.t('cc_'+cat+'_h'));
    const ul=rsEl('ul',{class:'vl cc','data-cc':cat});box.appendChild(ul);
    L.slice(0,60).forEach(function(f){
      const x=rsCcText(st,f),seen=[],row=rsEl('li',null,[rsEl('div',{class:'cc-t'},[rsEl('b',{text:x.t}),x.s?rsEl('span',{text:x.s}):null])]);
      const pl=rsEl('div',{class:'cc-p'});
      f.paths.forEach(function(p){const l=rsCcPlace(st,p).label||p;if(seen.indexOf(l)>=0)return;seen.push(l);
        if(seen.length<=4)pl.appendChild(rsEl('button',{type:'button',class:'pf-link','data-path':p,text:l,onclick:function(){close();rsCcGo(st,p);}}));});
      if(seen.length>4)pl.appendChild(rsEl('span',{class:'cc-m',text:'+'+(seen.length-4)}));
      if(cat==='dup')pl.appendChild(rsEl('button',{type:'button',class:'btn sm primary','data-act':'cc-share',onclick:function(){close();rsShareIn(st,f.act);}},[rsIcon('mdi:share-variant-outline'),rsEl('span',{text:st.t('cc_share')})]));
      if(cat==='bigimg')pl.appendChild(rsEl('button',{type:'button',class:'btn sm primary','data-act':'cc-shrink',onclick:function(){close();rsPicShrink(st,f);}},[rsIcon('mdi:image-size-select-large'),rsEl('span',{text:st.t('pic_go')})])); // 8.17.0
      row.appendChild(pl);ul.appendChild(row);
    });
    if(L.length>60)box.appendChild(rsEl('p',{class:'cc-x',text:'+'+(L.length-60)}));
  });
}
function rsShareIn(st,act,name){
  const r=rsShareAct(st.work,act,name);
  st._commit(r.cfg,'studio');
  const i=(st.work.actions||[]).findIndex(function(x){return x&&String(x.id)===r.id;});
  if(i>=0)rsCcGo(st,'actions['+i+']');
  return r;
}
function rsShowCheck(st){
  const f=st._findings||st._validate();
  let close=function(){};
  const cl=function(){close();},body=[];
  body.push(rsEl('h3',{class:'cc-h',text:st.t('cc_written')}));
  if(!f.length)body.push(rsEl('p',{class:'cc-x',text:st.t('valid_none')}));
  else{
    const ul=rsEl('ul',{class:'vl'});
    f.slice(0,200).forEach(function(x){ul.appendChild(rsEl('li',null,[rsEl('span',{class:'lv '+x.level,text:x.level}),
      rsEl('button',{type:'button',class:'pf-link cc-code','data-path':x.path||'',text:x.path||'(card)',onclick:function(){cl();rsCcGo(st,x.path||'');}}),rsEl('span',{class:'m',text:x.msg})]));});
    body.push(ul);
  }
  const box=rsEl('div',{class:'cc-box'}),wait=rsEl('p',{class:'cc-x','data-cc-wait':'',text:st.t('cc_wait')});
  body.push(box,wait);
  let list=rsContentCheck(st.work,st.hass);
  const draw=function(done){
    box.innerHTML='';rsCcList(st,box,list,cl);
    if(done){wait.textContent=list.length?'':st.t('cc_ok');wait.setAttribute('data-cc-done','');}
  };
  draw(false);
  close=st._panel(st.t('valid_title'),body,[{label:st.t('close'),id:'close'}]);
  const more=function(p){return Promise.resolve(p).then(function(x){list=list.concat(x||[]);if(box.isConnected)draw(false);},function(e){console.warn('[room-overlay-card] content check:',e);});};
  return Promise.all([more(rsContentImages(st.work)),more(rsContentTouch(st))]).then(function(){if(box.isConnected)draw(true);});
}
