
// ---- Pictures made smaller before they go to Home Assistant (v8.17.0) ---------------------------
// A phone photo has 4000 × 3000 points and 4 MB; a wall tablet shows half of that and has to unpack
// 48 MB of memory for it. So an uploaded picture is first scaled to at most RS_PIC_MAX points on its
// longer side. Home Assistant's picture store takes JPEG, PNG and GIF only, no WebP: a photo goes in
// as a JPEG, a picture with transparent places as a PNG. The much smaller WebP can be downloaded in
// the content check, for a folder like config/www.
const RS_PIC_MAX=2048,RS_PIC_PLAN=4096; // a floor plan is traced over at a large zoom, it keeps more
const RS_PIC_HA=['image/jpeg','image/png','image/gif'];
const RS_PIC_NOTES={}; // address → what became of the picture, for the form that shows it
function rsPicSize(n,cs){return n>=1048576?(n/1048576).toFixed(1).replace('.',cs?',':'.')+' MB':Math.max(1,Math.round(n/1024))+' kB';}
// the size to draw at: never larger than the picture is (pure)
function rsPicFit(w,h,max){const k=Math.min(1,max/Math.max(w,h));return[Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))];}
// whether the original can go as it is: a kind the store takes, small enough, and the copy would save little (pure)
function rsPicKeep(type,scaled,from,to){return RS_PIC_HA.indexOf(type)>=0&&!scaled&&to>from*0.8;}
function rsPicName(name,type){return(String(name||'picture').replace(/\.[a-z0-9]{2,5}$/i,'')||'picture')+({'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[type]||'');}
function rsPicBlob(cv,type,q){return new Promise(function(ok){try{cv.toBlob(function(b){ok(b&&b.type===type?b:null);},type,q);}catch(_){ok(null);}});}
async function rsPicLoad(blob){
  if(!/svg/.test(blob.type)&&typeof createImageBitmap==='function')try{return await createImageBitmap(blob);}catch(_){}
  const u=URL.createObjectURL(blob); // SVG, and browsers without the above
  try{const im=new Image();im.src=u;await(im.decode?im.decode():new Promise(function(ok,ko){im.onload=ok;im.onerror=ko;}));return im;}
  finally{setTimeout(function(){URL.revokeObjectURL(u);},1000);}
}
// → a canvas with the picture, scaled down by halves (one big step makes thin lines ragged), and whether it has transparent places
async function rsPicDraw(blob,max){
  const im=await rsPicLoad(blob),w0=im.naturalWidth||im.width,h0=im.naturalHeight||im.height;
  if(!(w0>0&&h0>0))throw new Error('no size');
  const wh=rsPicFit(w0,h0,max);let cur=im,cw=w0,ch=h0,cv;
  do{
    cw=Math.max(wh[0],Math.ceil(cw/2));ch=Math.max(wh[1],Math.ceil(ch/2));
    cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
    const x=cv.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(cur,0,0,cw,ch);cur=cv;
  }while(cw>wh[0]||ch>wh[1]);
  if(im.close)im.close();
  let alpha=false;
  if(!/jpe?g/.test(blob.type)){const d=cv.getContext('2d').getImageData(0,0,cw,ch).data;for(let i=3;i<d.length;i+=4)if(d[i]<250){alpha=true;break;}}
  return{cv:cv,w:cw,h:ch,w0:w0,h0:h0,alpha:alpha};
}
// what is uploaded for a chosen file → {file, w, h, w0, h0, from, to, alpha, same}. The one it cannot read goes as it is.
async function rsPicPrepare(I,file,max){
  const same={file:file,from:file.size,to:file.size,same:true};
  try{
    if(file.type==='image/gif')return same;
    const head=new Uint8Array(await file.slice(0,65536).arrayBuffer());
    if(I&&I.animated&&I.animated(head)){same.moving=true;return same;} // a scaled copy would be one still frame
    const p=await rsPicDraw(file,max||RS_PIC_MAX),type=p.alpha?'image/png':'image/jpeg',b=await rsPicBlob(p.cv,type,0.86);
    if(!b||rsPicKeep(file.type,p.w<p.w0,file.size,b.size))return Object.assign(same,{w:p.w0,h:p.h0,w0:p.w0,h0:p.h0});
    return{file:new File([b],rsPicName(file.name,type),{type:type}),w:p.w,h:p.h,w0:p.w0,h0:p.h0,from:file.size,to:b.size,alpha:p.alpha,same:false};
  }catch(e){console.warn('[room-overlay-card] studio: picture not scaled',e);return same;}
}
// a chosen file → its address in Home Assistant, with a line about what became of it. `t`, `hass`, `I` from a form or the studio.
async function rsPicUpload(o,file,max){
  const cs=!!(o.hass&&/^cs/.test(String(o.hass.language||''))),r=await rsPicPrepare(o.I,file,max);
  if(RS_PIC_HA.indexOf(r.file.type)<0)throw new Error(o.t(r.moving?'pic_moving':'pic_kind'));
  const url=await rsUploadImage(o.hass,r.file);
  const v={a:rsPicSize(r.from,cs),b:rsPicSize(r.to,cs),w:r.w,h:r.h};
  return{url:url,res:r,note:r.same?'':o.t('pic_done',v)+(r.alpha&&r.to>RS_CC_BIG?' '+o.t('pic_alpha'):'')};
}
// the Upload button of a picture's address: o = {t, hass, I, max, msg (an element), bare (icon only), onUrl(url)}
function rsPicButton(o){
  const file=rsEl('input',{type:'file',accept:'image/*',style:'display:none'}),lbl=rsEl('span',{class:'lbl',text:o.t('wiz_upload')});
  const btn=rsEl('button',{class:'btn sm'+(o.bare?' icon':''),type:'button','data-act':o.act||'pic-upload',title:o.t('wiz_upload_hint'),'aria-label':o.t('wiz_upload'),onclick:function(){file.click();}},[rsIcon('mdi:upload'),o.bare?null:lbl]);
  file.addEventListener('change',function(){
    const f=file.files&&file.files[0];if(!f)return;
    file.value='';o.msg.textContent=o.t('wiz_uploading');btn.disabled=true;
    rsPicUpload(o,f,o.max).then(function(r){o.msg.textContent=r.note;o.onUrl(r.url,r);},function(e){o.msg.textContent=o.t('wiz_upload_err',{m:String(e&&e.message||e)});})
      .then(function(){btn.disabled=false;});
  });
  return[btn,file];
}
// ---- the content check: a heavy picture made smaller ----
// every place that shows it gets the new address (pure)
function rsPicSwap(cfg,from,to){
  return(function walk(o){
    if(typeof o==='string')return o===from?to:o;
    if(Array.isArray(o))return o.map(walk);
    if(o&&typeof o==='object'){const n={};Object.keys(o).forEach(function(k){n[k]=walk(o[k]);});return n;}
    return o;
  })(cfg);
}
function rsPicWebpUrl(u){return String(u).replace(/\?.*$/,'').replace(/\.[a-z0-9]+$/i,'')+'.webp';}
function rsPicShrink(st,f){
  const cs=/^cs/.test(String(st.hass&&st.hass.language||'')),t=function(k,v){return st.t(k,v);},name=decodeURIComponent(String(f.id).replace(/\?.*$/,'').split('/').pop());
  const box=rsEl('div',{class:'cc-box','data-pic':''}),msg=rsEl('p',{class:'cc-x','data-pic-msg':'',text:t('pic_working')});box.appendChild(msg);
  let close=function(){};
  const use=function(u){close();st._commit(rsPicSwap(st.work,f.id,u),'studio');};
  close=st._panel(t('pic_title',{n:name}),[box],[{label:t('close'),id:'close'}]);
  const btn=function(act,icon,text,fn,cls){const b=rsEl('button',{type:'button',class:'btn sm'+(cls||''),'data-act':act,onclick:function(){fn(b);}},[rsIcon(icon),rsEl('span',{text:text})]);return b;};
  return(async function(){
    const r=await fetch(f.id);if(!r.ok)throw new Error('HTTP '+r.status);
    const bl=await r.blob(),head=new Uint8Array(await bl.slice(0,65536).arrayBuffer());
    if(st.I.animated&&st.I.animated(head)){msg.textContent=t('pic_moving');return;}
    const p=await rsPicDraw(bl,RS_PIC_MAX),wp=await rsPicBlob(p.cv,'image/webp',0.86),ht=p.alpha?'image/png':'image/jpeg',hb=await rsPicBlob(p.cv,ht,0.86);
    msg.textContent=t('pic_was',{a:rsPicSize(bl.size,cs),w:p.w0,h:p.h0})+(p.w<p.w0?' '+t('pic_dim',{w:p.w,h:p.h}):'');
    const row=function(k,b,kids){box.appendChild(rsEl('div',{class:'pic-way','data-way':k},[rsEl('b',{text:t('pic_'+k)+': '+rsPicSize(b.size,cs)}),rsEl('p',{class:'cc-x',text:t('pic_'+k+'_h',{n:rsPicName(name,b.type)})}),rsEl('div',{class:'cc-p'},kids)]));};
    let any=false;
    if(wp&&wp.size<bl.size*0.9){
      any=true;const to=rsPicWebpUrl(f.id),note=rsEl('span',{class:'cc-m'}),kids=[btn('pic-dl','mdi:download',t('pic_dl'),function(){
        const a=rsEl('a',{href:URL.createObjectURL(wp),download:rsPicName(name,'image/webp')});st._app.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},30000);},' primary')];
      if(/^\/local\//.test(f.id)&&to!==String(f.id).replace(/\?.*$/,''))kids.push(btn('pic-there','mdi:check',t('pic_there'),function(){
        fetch(to,{method:'HEAD',cache:'no-store'}).then(function(x){if(x.ok)use(to);else note.textContent=t('pic_not',{u:to});},function(){note.textContent=t('pic_not',{u:to});});}));
      kids.push(note);row('webp',wp,kids);
    }
    if(hb&&hb.size<bl.size*0.9&&st.hass&&typeof st.hass.fetchWithAuth==='function'){
      any=true;const note=rsEl('span',{class:'cc-m'});
      row('ha',hb,[btn('pic-ha','mdi:upload',t('pic_ha_go'),function(b){b.disabled=true;note.textContent=t('wiz_uploading');
        rsUploadImage(st.hass,new File([hb],rsPicName(name,ht),{type:ht})).then(use,function(e){b.disabled=false;note.textContent=t('wiz_upload_err',{m:String(e&&e.message||e)});});}),note]);
    }
    if(!any)msg.textContent+=' '+t('pic_no');
  })().catch(function(e){msg.textContent=t('pic_err',{m:String(e&&e.message||e)});});
}
