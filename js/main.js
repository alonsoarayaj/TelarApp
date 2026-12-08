'use strict';
/* ---------- start ---------- */
var saved=load();story=saved||sampleStory();
renderAll();if(saved)sweep();
$('saveState').textContent='Autoguardado activo';
try{
  if(window.claude&&window.claude.use){
    window.claude.use('downloads').then(function(d){dl=d||null},function(){dl=null});
  }
}catch(e){dl=null}
