'use strict';
/* ---------- toolbar ---------- */
$('storyTitle').addEventListener('input',function(){
  beforeEdit('title');story.title=this.value;
  var f=getP(story.start);if(f)f.title=this.value;
  renderCards();renderLinks();
  var ft=$('f-title');if(ft&&selId===story.start)ft.value=this.value;
  persist();
});
$('btnAdd').addEventListener('click',function(){
  snap();
  var cx=(wrap.scrollLeft+wrap.clientWidth/2)/zoom-W/2,cy=(wrap.scrollTop+wrap.clientHeight/2)/zoom-H/2;
  var p=addPassage('Pasaje '+story.n,cx,cy,getP(selId)||getP(story.start));
  selId=p.id;renderAll();persist();
  var f=$('f-title');if(f){f.focus();f.select()}
});
$('btnUndo').addEventListener('click',undo);
$('btnPlay').addEventListener('click',function(){openPlayer(story.start)});
var publishing=false;
$('btnPublish').addEventListener('click',function(){
  if(publishing)return;
  if(!SUPABASE_KEY){toast('Falta la clave de Supabase en js/nucleo.js');return}
  publishing=true;var b=this,t=b.textContent;b.disabled=true;b.textContent='Publicando…';
  function done(){publishing=false;b.disabled=false;b.textContent=t}
  withData().then(function(c){
    var title=String(c.title||'').trim().slice(0,120)||'Historia sin título';
    return fetch(SUPABASE_URL+'/rest/v1/stories',{method:'POST',
      headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Prefer:'return=minimal'},
      body:JSON.stringify({title:title,html:buildHtml(c)})});
  }).then(function(r){
    if(r.ok){toast('Historia publicada. Aparecerá en Recientes');done();return}
    return r.text().then(function(tx){var m='';try{var j=JSON.parse(tx);m=j.message||j.hint||''}catch(e){}throw new Error(r.status+(m?': '+m:''))});
  }).catch(function(e){console.error('Publicar:',e);toast('No se pudo publicar ('+(e&&e.message?e.message:'sin conexión')+')');done()});
});
function setZoom(z){
  var cx=(wrap.scrollLeft+wrap.clientWidth/2)/zoom,cy=(wrap.scrollTop+wrap.clientHeight/2)/zoom;
  zoom=z;updateSize();
  wrap.scrollLeft=cx*zoom-wrap.clientWidth/2;wrap.scrollTop=cy*zoom-wrap.clientHeight/2;
}
$('zIn').addEventListener('click',function(){var i=ZOOMS.indexOf(zoom);if(i<ZOOMS.length-1)setZoom(ZOOMS[i+1])});
$('zOut').addEventListener('click',function(){var i=ZOOMS.indexOf(zoom);if(i>0)setZoom(ZOOMS[i-1])});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){
    if(!$('player').hidden)closePlayer();else if(!$('fileModal').hidden)closeFile();else if(selId)selectId(null);
    return;
  }
  var tag=(e.target&&e.target.tagName)||'';
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'&&tag!=='INPUT'&&tag!=='TEXTAREA'&&tag!=='SELECT'){e.preventDefault();undo()}
});
