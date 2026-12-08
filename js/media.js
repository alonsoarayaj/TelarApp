'use strict';
/* ---------- media (imagen, video, música) ---------- */
var DB=null,URLS={},MAXB=100*1048576,bgm={a:null,key:'',on:true,wait:0};
function isHttp(u){return /^https?:\/\//i.test(String(u||''))}
function okUrl(u){u=String(u||'');return (isHttp(u)||/^data:/.test(u))?u:''}
function normMedia(m){
  if(typeof m==='string')return m;
  if(m&&(m.t==='img'||m.t==='vid')){var f=m.k==='file';
    return {t:m.t,k:f?'file':'url',u:f?'':okUrl(m.u),id:f?String(m.id||''):'',n:String(m.n||''),alt:String(m.alt||'')}}
  return typeof m==='object'?'':String(m);
}
function normMusic(m){m=m||{};var f=m.k==='file';
  return {mode:['keep','play','stop'].indexOf(m.mode)>=0?m.mode:'keep',k:f?'file':'url',u:f?'':okUrl(m.u),id:f?String(m.id||''):'',n:String(m.n||''),loop:m.loop!==false,vol:isFinite(m.vol)?Math.min(1,Math.max(0,+m.vol)):0.7}}
function idb(){return DB||(DB=new Promise(function(ok,no){var r=indexedDB.open('telar-media',1);r.onupgradeneeded=function(){r.result.createObjectStore('f')};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}}))}
function tx(mode,fn){return idb().then(function(db){return new Promise(function(ok,no){var t=db.transaction('f',mode),q=fn(t.objectStore('f'));t.oncomplete=function(){ok(q.result)};t.onerror=t.onabort=function(){no(t.error)}})})}
function putFile(b){var id='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  try{navigator.storage.persist()}catch(e){}
  return tx('readwrite',function(st){return st.put(b,id)}).then(function(){return id})}
function getFile(id){return tx('readonly',function(st){return st.get(id)})}
function srcOf(m){
  if(m.k!=='file')return Promise.resolve(m.u);
  if(URLS[m.id])return Promise.resolve(URLS[m.id]);
  return getFile(m.id).then(function(b){if(!b)throw 0;return URLS[m.id]=URL.createObjectURL(b)})}
function toData(b){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=no;r.readAsDataURL(b)})}
window.dataSrc=function(m){return m.k==='file'?getFile(m.id).then(function(b){return b?toData(b):''}):Promise.resolve('')};
function dataBlob(u){var i=u.indexOf(','),mt=u.slice(5,i).split(';')[0]||'application/octet-stream',bin=atob(u.slice(i+1)),a=new Uint8Array(bin.length);for(var j=0;j<bin.length;j++)a[j]=bin.charCodeAt(j);return new Blob([a],{type:mt})}
function eachMedia(st,fn){st.passages.forEach(function(p){p.paras.forEach(function(x){if(x&&typeof x==='object')fn(x)});if(p.music)fn(p.music)})}
function withData(){
  var c=JSON.parse(JSON.stringify(story)),jobs=[];
  eachMedia(c,function(m){if(m.k==='file')jobs.push(getFile(m.id).then(function(b){return b?toData(b):''}).then(function(d){m.k='url';m.u=d;m.id=''}))});
  return Promise.all(jobs).then(function(){return c})}
function pull(st){
  var jobs=[];
  eachMedia(st,function(m){if(m.k==='url'&&/^data:/.test(m.u)){try{jobs.push(putFile(dataBlob(m.u)).then(function(id){m.k='file';m.id=id;m.u=''}))}catch(e){}}});
  if(jobs.length)Promise.all(jobs).then(function(){if(story===st){renderAll();persist()}},function(){toast('No se pudieron guardar algunos archivos')})}
function sweep(){
  var used={};eachMedia(story,function(m){if(m.id)used[m.id]=1});
  tx('readonly',function(st){return st.getAllKeys()}).then(function(ks){ks.forEach(function(k){if(!used[k])tx('readwrite',function(st){return st.delete(k)})})}).catch(function(){})}
function embedOf(u){u=String(u);
  var m=u.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/i);
  if(m)return 'https://www.youtube-nocookie.com/embed/'+m[1];
  m=u.match(/^https?:\/\/(?:www\.)?vimeo\.com\/(?:.*\/)?(\d+)/i);
  return m?'https://player.vimeo.com/video/'+m[1]:''}
function mkMedia(m){
  if(!(m.k==='file'?m.id:m.u))return null;
  var e,em=m.t==='vid'&&m.k==='url'&&embedOf(m.u);
  if(em){e=document.createElement('iframe');e.src=em;e.allowFullscreen=true;e.setAttribute('allow','autoplay; encrypted-media; picture-in-picture');e.setAttribute('referrerpolicy','strict-origin-when-cross-origin');e.className='media vid';return e}
  e=document.createElement({img:'img',vid:'video',aud:'audio'}[m.t]||'img');e.className='media '+m.t;
  if(m.t==='img'){e.alt=m.alt||'';e.loading='lazy'}else{e.controls=true;e.preload='metadata';e.playsInline=true}
  e.addEventListener('error',function(){e.classList.add('bad');if(window.dataSrc&&!e._d){e._d=1;dataSrc(m).then(function(u){if(u){e.classList.remove('bad');e.src=u}})}});
  srcOf(m).then(function(u){e.src=u},function(){e.classList.add('bad')});
  return e}
function music(p){var m=p.music||{};
  if(m.mode==='stop'){stopM();return}
  if(m.mode!=='play'||!(m.k==='file'?m.id:m.u))return;
  var key=m.k+(m.id||m.u),v=isFinite(m.vol)?m.vol:0.7;
  if(bgm.a&&bgm.key===key){bgm.a.loop=m.loop!==false;bgm.a.volume=v;return}
  stopM();bgm.key=key;
  var a=bgm.a=new Audio();a.loop=m.loop!==false;a.volume=v;
  srcOf(m).then(function(u){if(bgm.a!==a)return;a.src=u;if(bgm.on)a.play().catch(function(){bgm.wait=1})},function(){})}
function stopM(){if(bgm.a){bgm.a.pause();bgm.a.removeAttribute('src')}bgm.a=null;bgm.key='';bgm.wait=0}
function toggleM(){bgm.on=!bgm.on;if(bgm.a){if(bgm.on)bgm.a.play().catch(function(){});else bgm.a.pause()}return bgm.on}
function kick(){if(bgm.wait&&bgm.a&&bgm.on){bgm.wait=0;bgm.a.play().catch(function(){})}}
$('plMusic').addEventListener('click',function(){this.textContent='Música: '+(toggleM()?'sí':'no')});
document.addEventListener('pointerdown',kick);
