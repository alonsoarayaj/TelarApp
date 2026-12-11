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
function publishNow(session){
  if(publishing||!session)return;
  publishing=true;var btn=$('btnPublish'),label=btn.textContent;btn.disabled=true;btn.textContent='Publicando…';
  function done(){publishing=false;btn.disabled=false;btn.textContent=label}
  withData().then(function(c){
    var title=String(c.title||'').trim().slice(0,120)||'Historia sin título',html=buildHtml(c);
    return sb.from('stories').insert({title:title,html:html,author_id:session.user.id}).then(function(r){
      /* si la columna author_id aún no existe, publica igual pero avisa */
      if(r.error&&/author_id/.test(r.error.message||''))
        return sb.from('stories').insert({title:title,html:html}).then(function(r2){r2.noAuthor=true;return r2});
      return r;
    });
  }).then(function(r){
    if(r.error)throw r.error;
    toast(r.noAuthor?'Historia publicada sin autor: falta ejecutar el SQL de cuentas':'Historia publicada. Aparecerá en Recientes');
    done();
  }).catch(function(e){
    console.error('Publicar:',e);
    var m=(e&&e.message)||'sin conexión',code=e&&e.code;
    if(code==='42501'||/row-level security/i.test(m))toast('Tu cuenta no tiene permiso para publicar: faltan las reglas (RLS) de la tabla stories');
    else if(code==='23503')toast('Tu cuenta aún no tiene perfil: ejecuta el script de cuentas (telar-cuentas.sql) en Supabase');
    else if(/jwt|token/i.test(m)){toast('Tu sesión venció. Inicia sesión de nuevo');acWaiting=true;openAccount('Inicia sesión para publicar')}
    else toast('No se pudo publicar ('+(code?code+': ':'')+m+')');
    done();
  });
}
$('btnPublish').addEventListener('click',function(){
  if(publishing)return;
  if(!sb){toast('No se pudo cargar el servicio de cuentas. Recarga la página');return}
  sb.auth.getSession().then(function(r){
    var s=r&&r.data&&r.data.session;
    if(!s){acWaiting=true;openAccount('Inicia sesión para publicar');return}
    publishNow(s);
  });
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
