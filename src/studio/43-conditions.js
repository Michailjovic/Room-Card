// ---- Conditions as a form (8.20.0) -----------------------------------------------------------------
// A condition used to be a YAML box everywhere: when an element shows, when the film runs, what an
// overlay's opacity depends on, an action with `condition`. Nearly all of them say "this entity is
// (not) X" once or twice, so that is a form now: an entity, a test, a value, and whether all of
// them or at least one must hold. Anything the form cannot say (and + or mixed, a key it does not
// know) stays YAML, untouched. What is not changed in the form is written back exactly as it was.
const RS_CO_KEYS=['entity','attribute','state','state_not','operator','value','above','below'];
const RS_CO_OPS=['is','not','>','>=','<','<=','between'];
function rsCoScalar(v){return v===null||['string','number','boolean'].indexOf(typeof v)>=0;}
// one test on one entity, nothing else in it
function rsCoSimple(o){
  if(!rsIsObj(o)||typeof o.entity!=='string'||!Object.keys(o).every(function(k){return RS_CO_KEYS.indexOf(k)>=0;}))return false;
  const kinds=[o.state!==undefined,o.state_not!==undefined,o.operator!==undefined||o.value!==undefined,o.above!==undefined||o.below!==undefined].filter(Boolean).length;
  const ok=function(v){return v===undefined||rsCoScalar(v)||(Array.isArray(v)&&v.length>0&&v.every(rsCoScalar));};
  return kinds<=1&&ok(o.state)&&ok(o.state_not)&&[o.value,o.above,o.below,o.attribute].every(function(v){return v===undefined||rsCoScalar(v);});
}
// a condition → {mode: 'all' | 'any', rows, shape: null | 'one' | 'list' | 'chain'}, null when the form cannot say it (pure)
function rsCoParse(v){
  if(v===undefined||v===null||(rsIsObj(v)&&!Object.keys(v).length))return{mode:'all',rows:[],shape:null};
  if(Array.isArray(v)){
    const rows=[];
    if(v.length===1){const p=rsCoParse(v[0]);return p&&p.rows.length?{mode:p.mode,rows:p.rows,shape:'list'}:null;}
    for(const x of v){const p=rsCoParse(x);if(!p||!p.rows.length||(p.rows.length>1&&p.mode!=='all'))return null;p.rows.forEach(function(r){rows.push(r);});}
    return{mode:'all',rows:rows,shape:'list'};
  }
  if(!rsIsObj(v))return null;
  const own=Object.assign({},v);delete own.and;delete own.or;
  if(!rsCoSimple(own)||(v.and!==undefined&&v.or!==undefined))return null;
  const k=v.and!==undefined?'and':(v.or!==undefined?'or':null);
  if(!k)return{mode:'all',rows:[own],shape:'one'};
  const mode=k==='and'?'all':'any',p=rsCoParse(v[k]);
  if(!p||!p.rows.length||(p.rows.length>1&&p.mode!==mode))return null;
  return{mode:mode,rows:[own].concat(p.rows),shape:'chain'};
}
// …and back (pure). listOk: the key takes a list of conditions
function rsCoBuild(mode,rows,shape,listOk){
  if(!rows.length)return undefined;
  if(rows.length===1)return shape==='list'?[rows[0]]:rows[0];
  if(mode==='all'&&(shape==='list'||(listOk&&shape!=='chain')))return rows.slice();
  const k=mode==='all'?'and':'or';
  return rows.slice(0,-1).reduceRight(function(acc,r){const n=Object.assign({},r);n[k]=acc;return n;},rows[rows.length-1]);
}
function rsCoOp(r){return r.state_not!==undefined?'not':(r.operator!==undefined||(r.value!==undefined&&r.state===undefined)?String(r.operator||''):(r.above!==undefined||r.below!==undefined?'between':'is'));}
function rsCoText(v){return v===undefined||v===null?'':(Array.isArray(v)?v.map(String).join(', '):String(v));}
// what was typed, in the kind the old value had: a list stays a list, a number a number
function rsCoVal(s,old){
  s=String(s).trim();
  const one=function(x,o){return typeof o==='number'&&x!==''&&isFinite(Number(x))?Number(x):(typeof o==='boolean'&&(x==='true'||x==='false')?x==='true':x);};
  if(Array.isArray(old)||(s.indexOf(',')>=0&&!(typeof old==='string'&&old.indexOf(',')>=0))){
    const l=s.split(',').map(function(x){return x.trim();}).filter(function(x){return x!=='';});
    const o0=Array.isArray(old)?old[0]:old;return l.map(function(x){return one(x,o0);});
  }
  return one(s,old);
}
// one line for a list row: "light.x = on"
function rsCoLine(ctx,v){
  const p=rsCoParse(v);if(!p||!p.rows.length)return'';
  const r=p.rows[0],op=rsCoOp(r),st=ctx.hass&&ctx.hass.states&&ctx.hass.states[r.entity],nm=(st&&st.attributes&&st.attributes.friendly_name)||r.entity;
  const val=op==='is'?'= '+rsCoText(r.state):op==='not'?'≠ '+rsCoText(r.state_not):op==='between'?[r.above!==undefined?'> '+r.above:'',r.below!==undefined?'< '+r.below:''].filter(Boolean).join(' · '):op+' '+rsCoText(r.value);
  return nm+' '+val+(p.rows.length>1?' +'+(p.rows.length-1):'');
}
// values worth offering for an entity (or its attribute): what it is now, its options, on / off
function rsCoSuggest(ctx,r){
  const st=ctx.hass&&ctx.hass.states&&ctx.hass.states[r.entity],a=(st&&st.attributes)||{},l=[];
  const add=function(x){if(x!==undefined&&x!==null&&typeof x!=='object'&&l.indexOf(String(x))<0)l.push(String(x));};
  if(r.attribute){add(a[r.attribute]);return l;}
  if(st)add(st.state);
  [].concat(Array.isArray(a.options)?a.options:[],Array.isArray(a.hvac_modes)?a.hvac_modes:[]).forEach(add);
  const d=String(r.entity||'').split('.')[0];
  if(['light','switch','binary_sensor','input_boolean','fan','media_player','humidifier','automation'].indexOf(d)>=0){add('on');add('off');}
  if(d==='media_player')['playing','paused','idle'].forEach(add);
  if(d==='cover')['open','closed','opening','closing'].forEach(add);
  if(d==='person'||d==='device_tracker')['home','not_home'].forEach(add);
  add('unavailable');
  return l;
}
// The form of one condition. o: {list: the key takes a list}. null: only YAML can say it.
function rsCondWidget(ctx,value,onChange,o){
  o=o||{};
  const p=rsCoParse(value);if(!p)return null;
  let mode=p.mode,rows=p.rows.map(function(r){return Object.assign({},r);}),cur=value;const shape=p.shape;
  if(!rows.length)rows.push({entity:'',state:'on'});
  const box=rsEl('div',{class:'pf-co'}),list=rsEl('div',{class:'pf-co-l'}),foot=rsEl('div',{class:'pf-co-f'}),now=rsEl('span',{class:'pf-co-now','aria-live':'polite'});
  now._rsLive=function(){ // does it hold right now, with the states Home Assistant reports
    const S=ctx.hass&&ctx.hass.states,ok=!!(S&&cur!==undefined&&ctx.I&&ctx.I.evalCond);
    now.hidden=!ok;if(!ok)return;
    const y=ctx.I.evalCond(cur,S);now.className='pf-co-now '+(y?'yes':'no');now.textContent=ctx.t(y?'co_yes':'co_no');
  };
  const commit=function(){cur=rsCoBuild(mode,rows.filter(function(r){return r.entity;}),shape,o.list);onChange(cur);now._rsLive();};
  const draw=function(){
    list.textContent='';foot.textContent='';
    if(rows.length>1){
      const m=rsEl('select',{class:'pf-in','data-co':'mode','aria-label':ctx.t('co_mode')});
      ['all','any'].forEach(function(k){m.appendChild(rsEl('option',{value:k,text:ctx.t('co_'+k)}));});m.value=mode;
      m.addEventListener('change',function(){mode=m.value;commit();});list.appendChild(m);
    }
    rows.forEach(function(r,i){
      const row=rsEl('div',{class:'pf-co-r','data-co-row':String(i)}),op=rsCoOp(r);
      const top=rsEl('div',{class:'pf-co-t'},[rsEntityInput(ctx,r.entity,null,function(v){r.entity=v||'';commit();draw();})]);
      if(rows.length>1||r.entity)top.appendChild(rsEl('button',{type:'button',class:'pf-ib','data-act':'co-del',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){rows.splice(i,1);commit();if(!rows.length)rows.push({entity:'',state:'on'});draw();}},[rsIcon('mdi:close')]));
      row.appendChild(top);
      const line=rsEl('div',{class:'pf-co-v'});
      const st=ctx.hass&&ctx.hass.states&&ctx.hass.states[r.entity],an=st&&st.attributes?Object.keys(st.attributes).filter(function(k){return typeof st.attributes[k]!=='object'&&['friendly_name','icon','entity_picture','attribution','supported_features'].indexOf(k)<0;}):[];
      const dl=function(inp,l){if(!l.length)return;const d=rsEl('datalist',{id:'rs-co-'+Math.random().toString(36).slice(2)});l.forEach(function(x){d.appendChild(rsEl('option',{value:x}));});inp.setAttribute('list',d.id);line.appendChild(d);};
      if(r.attribute!==undefined||r._at){
        const at=rsEl('input',{type:'text',class:'pf-in','data-co':'attr',spellcheck:'false',placeholder:ctx.t('co_attr'),'aria-label':ctx.t('co_attr')});at.value=rsCoText(r.attribute);dl(at,an);
        at.addEventListener('change',function(){const v=at.value.trim();if(v)r.attribute=v;else delete r.attribute;delete r._at;commit();draw();});line.appendChild(at);
      }
      const sel=rsEl('select',{class:'pf-in','data-co':'op','aria-label':ctx.t('co_op')});
      RS_CO_OPS.concat(RS_CO_OPS.indexOf(op)<0?[op]:[]).forEach(function(k){sel.appendChild(rsEl('option',{value:k,text:k==='is'||k==='not'||k==='between'?ctx.t('co_'+k):k}));});sel.value=op;
      sel.addEventListener('change',function(){
        const k=sel.value,old=r.state!==undefined?r.state:(r.state_not!==undefined?r.state_not:(r.value!==undefined?r.value:(r.above!==undefined?r.above:r.below)));
        ['state','state_not','operator','value','above','below'].forEach(function(x){delete r[x];});
        const n=parseFloat(Array.isArray(old)?old[0]:old);
        if(k==='is')r.state=old===undefined?'':(typeof old==='number'?String(old):old);
        else if(k==='not')r.state_not=old===undefined?'':(typeof old==='number'?String(old):old);
        else if(k==='between')r.above=isFinite(n)?n:0;
        else{r.operator=k;r.value=isFinite(n)?n:0;}
        commit();draw();
      });
      line.appendChild(sel);
      const val=function(key,label,num){
        const inp=rsEl('input',{type:'text',class:'pf-in','data-co':key,spellcheck:'false','aria-label':label,placeholder:label,inputmode:num?'decimal':null});inp.value=rsCoText(r[key]);
        inp.addEventListener('change',function(){
          const s=inp.value.trim();if(s===rsCoText(r[key]))return;
          if(num){const n=Number(s.replace(',','.'));if(s==='')delete r[key];else if(isFinite(n))r[key]=n;else{inp.value=rsCoText(r[key]);return;}}
          else r[key]=rsCoVal(s,r[key]);
          commit();
        });
        line.appendChild(inp);return inp;
      };
      if(op==='between'){val('above',ctx.t('co_above'),true);val('below',ctx.t('co_below'),true);}
      else if(op==='is'||op==='not')dl(val(op==='is'?'state':'state_not',ctx.t('co_val'),false),rsCoSuggest(ctx,r));
      else val('value',ctx.t('co_num'),true);
      row.appendChild(line);
      if(r.entity&&r.attribute===undefined&&!r._at&&an.length)row.appendChild(rsEl('button',{type:'button',class:'pf-link','data-act':'co-attr',text:ctx.t('co_attr_add'),onclick:function(){Object.defineProperty(r,'_at',{value:true,configurable:true,enumerable:false});draw();const i2=list.querySelectorAll('[data-co-row]')[i];const f=i2&&i2.querySelector('[data-co="attr"]');if(f)f.focus();}}));
      list.appendChild(row);
    });
    if(rows.every(function(r){return r.entity;}))foot.appendChild(rsEl('button',{type:'button',class:'pf-add','data-act':'co-add',onclick:function(){rows.push({entity:'',state:'on'});draw();const l=list.querySelectorAll('[data-co-row]'),f=l[l.length-1].querySelector('input');if(f)f.focus();}},[rsIcon('mdi:plus'),rsEl('span',{text:ctx.t('co_add')})]));
    foot.appendChild(now);now._rsLive();
  };
  now.setAttribute('data-live','');
  draw();box.appendChild(list);box.appendChild(foot);
  return box;
}
// A value that depends on a condition (list:condVal): the first one that holds is used, the last
// one without a condition is what is left. null when an item holds more than that.
function rsCondValWidget(ctx,arr,onChange,o){
  if(!Array.isArray(arr)||!arr.every(function(x){return rsIsObj(x)&&Object.keys(x).every(function(k){return k==='condition'||k==='value';});}))return null;
  let cur=arr.slice();const box=rsEl('div',{class:'pf-cv'});
  const put=function(i,k,v){const n=cur.slice(),it=Object.assign({},n[i]);if(v===undefined)delete it[k];else it[k]=v;n[i]=it;cur=n;onChange(n);};
  const all=function(n){cur=n;onChange(n.length?n:undefined);ctx.rerender();};
  cur.forEach(function(it,i){
    const c='condition'in it,row=rsEl('div',{class:'pf-cv-i','data-cv':String(i)});
    row.appendChild(rsEl('div',{class:'pf-cv-h'},[rsEl('span',{class:'pf-l',text:ctx.t(c?(i?'cv_or_when':'cv_when'):'cv_else')}),
      rsEl('button',{type:'button',class:'pf-ib','data-act':'cv-del',title:ctx.t('remove'),'aria-label':ctx.t('remove'),onclick:function(){const n=cur.slice();n.splice(i,1);all(n);}},[rsIcon('mdi:close')])]));
    if(c)row.appendChild(rsCondWidget(ctx,it.condition,function(v){put(i,'condition',v===undefined?{}:v);})||rsYamlWidget(ctx,it.condition,function(v){put(i,'condition',v===undefined?{}:v);},2));
    row.appendChild(rsEl('div',{class:'pf-cv-v'},[rsEl('span',{class:'pf-l',text:ctx.t('cv_value')}),rsSimpleWidget(ctx,o.simple||'str',it.value,function(v){put(i,'value',v===undefined?'':v);},{icon:o.icon})]));
    box.appendChild(row);
  });
  box.appendChild(rsEl('button',{type:'button',class:'pf-add','data-act':'cv-add',onclick:function(){
    const n=cur.slice(),last=n.length&&!('condition'in n[n.length-1]);
    n.splice(last?n.length-1:n.length,0,{condition:{entity:'',state:'on'},value:o.simple==='num'?1:''});all(n);
  }},[rsIcon('mdi:plus'),rsEl('span',{text:ctx.t('cv_add')})]));
  return box;
}
