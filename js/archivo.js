'use strict';
/* ---------- file dialog ---------- */
function openFile(){
  $('jsonBox').value=projectJson();
  $('dlProject').hidden=$('dlHtml').hidden=false;$('dlNote').hidden=true;
  $('fileModal').hidden=false;$('fmClose').focus();
}
function closeFile(){$('fileModal').hidden=true}
$('btnFile').addEventListener('click',openFile);
$('fmClose').addEventListener('click',closeFile);
$('fileModal').addEventListener('pointerdown',function(e){if(e.target===$('fileModal'))closeFile()});
$('dlProject').addEventListener('click',function(){withData().then(function(c){saveFile(fileName('.json'),JSON.stringify(c,null,2),'Proyecto descargado')},function(){toast('No se pudieron leer los archivos')})});
$('dlHtml').addEventListener('click',function(){withData().then(function(c){saveFile(fileName('.html'),buildHtml(c),'Historia jugable descargada')},function(){toast('No se pudieron leer los archivos')})});
$('openFile').addEventListener('change',function(){
  var f=this.files&&this.files[0];if(!f)return;
  var rd=new FileReader();
  rd.onload=function(){try{if(importStory(JSON.parse(String(rd.result))))closeFile()}catch(e){toast('No se pudo leer el archivo')}};
  rd.readAsText(f);this.value='';
});
$('copyJson').addEventListener('click',function(){
  var box=$('jsonBox');
  function fallback(){box.focus();box.select();toast('Texto seleccionado. Copia con Ctrl+C')}
  try{navigator.clipboard.writeText(box.value).then(function(){toast('Proyecto copiado')},fallback)}catch(e){fallback()}
});
$('loadJson').addEventListener('click',function(){
  try{if(importStory(JSON.parse($('jsonBox').value)))closeFile()}catch(e){toast('El texto no es un proyecto válido')}
});
var newArmed=false,newTimer=null;
$('newStory').addEventListener('click',function(){
  var b=this;
  if(!newArmed){newArmed=true;b.textContent='¿Seguro? Se reemplaza la historia';newTimer=setTimeout(function(){newArmed=false;b.textContent='Empezar historia en blanco'},4000);return}
  clearTimeout(newTimer);newArmed=false;b.textContent='Empezar historia en blanco';
  snap();story=blankStory();selId=null;renderAll();persist();closeFile();toast('Historia nueva. Puedes deshacer.');
});
