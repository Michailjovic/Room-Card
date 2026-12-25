// ---- Controls of a device, for the wide panels (8.11.0) ----------------------------------------
// A list of entities ({entity, name?, icon?} or just the id) as big plain controls, by what each can do:
//   select, input_select            a button per option (more than eight: a drop-down)
//   fan                             a button per speed; without speeds its preset modes, else a switch
//   switch, input_boolean, light…   a switch; a lock is on when it is locked
//   number, input_number            − value +
//   anything else                   its state
// rocCtHtml is pure; rocCtClick does what data-ct asks for. What was asked for and has not come back yet
// (cloud devices take seconds) is kept in `pend` for a while, so that a control does not jump back.
const ROC_CT_STR={
  en:{lo:'Low',mid:'Medium',hi:'High',lvl:'{n}',less:'Less',more:'More',na:'not available',off_only:'Can be set while it runs.',
    o:{off:'Off',on:'On',low:'Low',medium:'Medium',mid:'Medium',high:'High',auto:'Auto',normal:'Auto',smart:'Smart',continuous:'Continuous',laundry:'Dry laundry',dry_clothes:'Dry laundry',purify:'Clean the air',purifier:'Clean the air',sleep:'Sleep',quiet:'Quiet',silent:'Quiet',eco:'Eco',boost:'Boost',turbo:'Turbo',manual:'Manual',fan:'Fan only',fan_only:'Fan only',cancel:'Off',comfort:'Comfort',away:'Away',home:'Home'}},
  cs:{lo:'Slabě',mid:'Středně',hi:'Silně',lvl:'{n}',less:'Méně',more:'Více',na:'nedostupné',off_only:'Půjde nastavit, až poběží.',
    o:{off:'Vypnuto',on:'Zapnuto',low:'Slabě',medium:'Středně',mid:'Středně',high:'Silně',auto:'Automaticky',normal:'Automaticky',smart:'Chytrý',continuous:'Nepřetržitě',laundry:'Sušit prádlo',dry_clothes:'Sušit prádlo',purify:'Čistit vzduch',purifier:'Čistit vzduch',sleep:'Noční',quiet:'Tichý',silent:'Tichý',eco:'Úsporně',boost:'Naplno',turbo:'Naplno',manual:'Ručně',fan:'Jen ventilátor',fan_only:'Jen ventilátor',cancel:'Vypnuto',comfort:'Komfort',away:'Pryč',home:'Doma'}},
};
function rocCtT(lang,k,v){const t=ROC_CT_STR[lang]||ROC_CT_STR.en;let s=t[k]!=null?t[k]:ROC_CT_STR.en[k];if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);return s;}
// an option in the user's language: the card's words, Home Assistant's translation, else the option as it is
function rocCtWord(lang,hass,st,attr,v){
  const raw=String(v),k=raw.toLowerCase().replace(/[\s-]+/g,'_'),o=(ROC_CT_STR[lang]||ROC_CT_STR.en).o;
  if(o[k])return o[k];
  const rp=/^rpm(\d+)$/.exec(k),gc=/^gc(\d+)$/.exec(k);if(rp)return rp[1]+(lang==='cs'?' ot.':' rpm');if(gc)return gc[1]+'\u00a0°C'; // Home Connect
  try{const h=attr?hass.formatEntityAttributeValue&&hass.formatEntityAttributeValue(st,attr,raw):hass.formatEntityState&&hass.formatEntityState(st,raw);if(h&&String(h).toLowerCase().replace(/[\s_-]/g,'')!==raw.toLowerCase().replace(/[\s_-]/g,''))return String(h);}catch(_){}
  const s=raw.replace(/_/g,' ').trim();return s.charAt(0).toUpperCase()+s.slice(1);
}
function rocCtList(l){return(Array.isArray(l)?l:[]).map(function(c){return typeof c==='string'?{entity:c}:c;}).filter(function(c){return c&&typeof c==='object'&&c.entity;});}
function rocCtSpeeds(st){const s=rocHcNum(st&&st.attributes&&st.attributes.percentage_step),n=s>0?Math.round(100/s):0;return n>=2&&n<=6?n:0;}
function rocCtSpeedName(lang,i,n){return n===2?rocCtT(lang,i?'hi':'lo'):n===3?rocCtT(lang,['lo','mid','hi'][i]):rocCtT(lang,'lvl',{n:i+1});}
// what is waiting for the device: pend[entity] = {v, at}
function rocCtPend(pend,id,cur,now){const p=pend&&pend[id];if(!p)return cur;if(String(p.v)===String(cur)||now-p.at>15000){delete pend[id];return cur;}return p.v;}
function rocCtSeg(id,kind,opts,cur,dis){ // opts: [[value, word]]
  return'<div class="ct-seg'+(opts.length>3?' wide':'')+'" style="--n:'+Math.min(opts.length,4)+'">'+opts.map(function(o){const on=String(o[0])===String(cur);return'<button data-ct="'+kind+'" data-ce="'+rocHcEsc(id)+'" data-cv="'+rocHcEsc(o[0])+'" aria-pressed="'+on+'"'+(on?' class="on"':'')+(dis?' disabled':'')+'>'+rocHcEsc(o[1])+'</button>';}).join('')+'</div>';
}
function rocCtStep(lang,id,kind,v,unit,min,max,step,label){
  const d=(String(step).split('.')[1]||'').length;
  return'<div class="ct-step"><button data-ct="'+kind+'" data-ce="'+rocHcEsc(id)+'" data-cv="'+Math.max(min,+(v-step).toFixed(6))+'" aria-label="'+rocHcEsc(label+': '+rocCtT(lang,'less'))+'"'+(v<=min?' disabled':'')+'>−</button><b>'+rocHcEsc(rocHcFmt(lang,v,d))+(unit?'<small>'+rocHcEsc(unit)+'</small>':'')+'</b><button data-ct="'+kind+'" data-ce="'+rocHcEsc(id)+'" data-cv="'+Math.min(max,+(v+step).toFixed(6))+'" aria-label="'+rocHcEsc(label+': '+rocCtT(lang,'more'))+'"'+(v>=max?' disabled':'')+'>+</button></div>';
}
// one control; X: {lang, hass, pend, now, run: the device runs}
function rocCtHtml(c,X){
  const S=X.hass.states,st=S[c.entity],L=X.lang,E=rocHcEsc,dom=c.entity.split('.')[0],a=st&&st.attributes||{};
  const name=c.name||a.friendly_name||c.entity,na=!st||st.state==='unavailable'||st.state==='unknown'&&dom!=='select';
  const block=function(h,n){return'<div class="ct"><h5>'+E(name)+'</h5>'+h+(n?'<p>'+E(n)+'</p>':'')+'</div>';};
  if(na)return'<div class="ct-sw na"><span>'+E(name)+'</span><em>'+E(rocCtT(L,'na'))+'</em></div>';
  if((dom==='select'||dom==='input_select')&&Array.isArray(a.options)){
    const cur=rocCtPend(X.pend,c.entity,st.state,X.now);
    if(a.options.length<=8)return block(rocCtSeg(c.entity,'select',a.options.map(function(o){return[o,rocCtWord(L,X.hass,st,'',o)];}),cur));
    return block('<select class="ct-dd" data-ct="select" data-ce="'+E(c.entity)+'" aria-label="'+E(name)+'">'+a.options.map(function(o){return'<option value="'+E(o)+'"'+(String(o)===String(cur)?' selected':'')+'>'+E(rocCtWord(L,X.hass,st,'',o))+'</option>';}).join('')+'</select>');
  }
  if(dom==='fan'){
    const n=rocCtSpeeds(st),off=X.run===false&&st.state==='off'; // setting the speed would switch the whole device on
    if(n){const cur=rocCtPend(X.pend,c.entity,Math.round(rocHcNum(a.percentage)/100*n),X.now),o=[];for(let i=0;i<n;i++)o.push([i+1,rocCtSpeedName(L,i,n)]);return block(rocCtSeg(c.entity,'speed',o,cur,off),off?rocCtT(L,'off_only'):'');}
    if(Array.isArray(a.preset_modes)&&a.preset_modes.length)return block(rocCtSeg(c.entity,'preset',a.preset_modes.map(function(o){return[o,rocCtWord(L,X.hass,st,'preset_mode',o)];}),rocCtPend(X.pend,c.entity,a.preset_mode,X.now),off),off?rocCtT(L,'off_only'):'');
  }
  if(dom==='number'||dom==='input_number'){
    const v=rocHcNum(rocCtPend(X.pend,c.entity,st.state,X.now));
    if(isFinite(v))return block(rocCtStep(L,c.entity,'number',v,a.unit_of_measurement,isFinite(rocHcNum(a.min))?rocHcNum(a.min):0,isFinite(rocHcNum(a.max))?rocHcNum(a.max):100,rocHcNum(a.step)>0?rocHcNum(a.step):1,name));
  }
  if(/^(switch|input_boolean|light|fan|lock|siren|automation)$/.test(dom)){
    const on=String(rocCtPend(X.pend,c.entity,dom==='lock'?st.state==='locked':st.state==='on',X.now))==='true';
    return'<button class="ct-sw" role="switch" aria-checked="'+on+'" data-ct="toggle" data-ce="'+E(c.entity)+'" data-cv="'+!on+'"><span>'+E(name)+'</span><i></i></button>';
  }
  return'<div class="ct-sw"><span>'+E(name)+'</span><em>'+E(rocFmtState(X.hass,st,{}))+'</em></div>';
}
// every device in a list: the blocks first, then the switches together
function rocCtAll(list,X){
  const h=rocCtList(list).map(function(c){return rocCtHtml(c,X);});
  const sw=h.filter(function(x){return/^<(button|div) class="ct-sw/.test(x);});
  return h.filter(function(x){return sw.indexOf(x)<0;}).join('')+(sw.length?'<div class="ct-sws">'+sw.join('')+'</div>':'');
}
function rocCtClick(card,pend,k,id,v){
  const dom=id.split('.')[0],call=function(d,s,data){try{const p=card._hass.callService(d,s,Object.assign({entity_id:id},data||{}));if(p&&p.catch)p.catch(function(e){delete pend[id];console.warn('[room-overlay-card] '+d+'.'+s+' failed:',(e&&e.message)||e);});}catch(e){console.warn('[room-overlay-card] '+d+'.'+s+':',e);}};
  pend[id]={v:v,at:Date.now()};
  if(k==='select')call(dom,'select_option',{option:v});
  else if(k==='speed'){const n=rocCtSpeeds(card._hass.states[id])||1;call('fan','set_percentage',{percentage:Math.round(+v*100/n)});}
  else if(k==='preset')call('fan','set_preset_mode',{preset_mode:v});
  else if(k==='toggle'){if(dom==='lock')call('lock',v==='true'?'lock':'unlock');else call('homeassistant',v==='true'?'turn_on':'turn_off');}
  else if(k==='number'){ // a few taps in a row are one change
    clearTimeout(pend['#'+id]);pend['#'+id]=setTimeout(function(){delete pend['#'+id];call(dom,'set_value',{value:+v});},700);
  }
}
const ROC_CT_CSS='.ct h5,.ap-b h5{margin:0 0 8px;font-size:14px;line-height:1.3;font-weight:500;color:#aab2bd;}.ct p{margin:7px 0 0;font-size:14px;line-height:1.35;color:#aab2bd;}.ct-seg{display:grid;grid-template-columns:repeat(var(--n,2),minmax(0,1fr));gap:8px;}.ct-seg button{min-height:50px;border:0;border-radius:13px;background:rgba(255,255,255,.08);color:inherit;font:inherit;font-size:15px;font-weight:600;line-height:1.2;padding:4px 6px;cursor:pointer;overflow-wrap:anywhere;}.ct-seg button.on{background:#f1f3f5;color:#14171b;}.ct-seg button[disabled],.ct-step button[disabled]{opacity:.45;cursor:default;}'
  +'@container (max-width:560px){.ct-seg.wide{grid-template-columns:repeat(2,minmax(0,1fr));}}.ct-step{display:flex;align-items:center;justify-content:space-between;gap:12px;}.ct-step button{flex:none;width:64px;height:52px;border:0;border-radius:13px;background:rgba(255,255,255,.1);color:inherit;font:inherit;font-size:24px;cursor:pointer;}.ct-step b{font-size:34px;line-height:1.1;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap;}.ct-step b small{font-size:17px;font-weight:500;letter-spacing:0;color:#aab2bd;margin-left:4px;}'
  +'.ct-dd{width:100%;min-height:50px;border:0;border-radius:13px;background:#2a3038;color:inherit;font:inherit;font-size:16px;padding:0 12px;}.ct-sw{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:50px;box-sizing:border-box;border:0;border-top:1px solid rgba(255,255,255,.09);background:none;color:inherit;font:inherit;font-size:16px;padding:0;text-align:left;}button.ct-sw{cursor:pointer;}.ct-sws>:first-child{border-top:0;}.ct-sw em{font-style:normal;color:#aab2bd;font-size:15px;}.ct-sw i{flex:none;width:50px;height:30px;border-radius:15px;background:#4a525d;padding:3px;box-sizing:border-box;}.ct-sw i::before{content:"";display:block;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s;}.ct-sw[aria-checked=true] i{background:var(--roc-active-c);}.ct-sw[aria-checked=true] i::before{transform:translateX(20px);}';
