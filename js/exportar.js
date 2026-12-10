'use strict';
/* ---------- export ---------- */
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function projectJson(){return JSON.stringify(story,null,2)}
function buildHtml(st){
  st=st||story;
  var FNS=[embedOf,mkMedia,music,stopM,toggleM,kick].map(String).join('\n');
  var data=JSON.stringify({title:st.title,start:st.start,passages:st.passages.map(function(p){
    return {id:p.id,title:p.title,subtitle:p.subtitle,paras:p.paras,music:p.music,style:p.style,enter:p.enter,exit:p.exit,choices:p.choices.map(function(c){return {label:c.label,to:c.to}})};
  })}).replace(/</g,'\\u003c');
  var tpl=`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>__TITLE__</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet"><style>
:root{--bg:#F5EFE5;--ink:#30231B;--line:#DFD1BF;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#241811;--ink:#F5EAD9;--line:#5B4332;color-scheme:dark}}
body{margin:0;min-height:100vh;background:var(--bg);color:var(--ink);font:19px/1.65 Georgia,'Times New Roman',serif}
@media (prefers-reduced-motion:no-preference){body{transition:background-color .5s ease,color .5s ease}}
main{max-width:38rem;margin:0 auto;padding:40px 20px 80px}
h2{font-family:'Playfair Display',Georgia,serif;font-size:1.65em;line-height:1.2;font-weight:700;margin:0 0 .7em;overflow-wrap:anywhere}
h2.has-sub{margin-bottom:.2em}
.subt{opacity:.7;font-style:italic;font-size:.95em;margin:0 0 1.5em}
p{margin:0 0 1.1em;white-space:pre-line;overflow-wrap:anywhere}
.ch{display:flex;flex-direction:column;gap:10px;margin-top:28px}
button{font:600 16px/1.4 'DM Sans',system-ui,sans-serif;text-align:left;padding:13px 16px;border-radius:10px;border:1px solid var(--line);background:transparent;color:inherit;cursor:pointer}
@supports (background:color-mix(in srgb,red 10%,transparent)){
button{border-color:color-mix(in srgb,currentColor 28%,transparent);background:color-mix(in srgb,currentColor 7%,transparent)}
button:hover:not(:disabled){background:color-mix(in srgb,currentColor 14%,transparent);border-color:currentColor}
}
button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
button:disabled{opacity:.4;cursor:default}
main[data-align=center] .ch button{text-align:center}
.tools{display:flex;gap:8px;margin-top:48px}
.tools button{padding:6px 10px;font-size:13px;opacity:.75}
.media{display:block;max-width:100%;margin:0 auto 1.2em;border-radius:8px}
video.media,iframe.media{width:100%}
iframe.media{aspect-ratio:16/9;border:0}
.media.bad{min-height:48px;opacity:.4}
.end{font:600 13px system-ui,sans-serif;letter-spacing:.25em;text-transform:uppercase;opacity:.6;text-align:center;margin-top:36px}
@keyframes inFade{from{opacity:0}to{opacity:1}}
@keyframes inUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
@keyframes inSlide{from{opacity:0;transform:translateX(44px)}to{opacity:1;transform:none}}
@keyframes inZoom{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
@keyframes inBlur{from{opacity:0;filter:blur(14px)}to{opacity:1;filter:none}}
@keyframes outFade{to{opacity:0}}
@keyframes outUp{to{opacity:0;transform:translateY(-28px)}}
@keyframes outSlide{to{opacity:0;transform:translateX(-44px)}}
@keyframes outZoom{to{opacity:0;transform:scale(1.06)}}
@keyframes outBlur{to{opacity:0;filter:blur(14px)}}
.t-in-fade{animation:inFade var(--td,500ms) ease both}
.t-in-up{animation:inUp var(--td,500ms) ease both}
.t-in-slide{animation:inSlide var(--td,500ms) ease both}
.t-in-zoom{animation:inZoom var(--td,500ms) ease both}
.t-in-blur{animation:inBlur var(--td,500ms) ease both}
.t-out-fade{animation:outFade var(--td,500ms) ease both}
.t-out-up{animation:outUp var(--td,500ms) ease both}
.t-out-slide{animation:outSlide var(--td,500ms) ease both}
.t-out-zoom{animation:outZoom var(--td,500ms) ease both}
.t-out-blur{animation:outBlur var(--td,500ms) ease both}
</style></head><body><main id="m"><div id="r"></div><div class="tools"><button id="back">Volver</button><button id="again">Reiniciar</button><button id="mus" hidden>Música: sí</button></div></main>
<script type="application/json" id="d">__DATA__<\/script>
<script>
(function(){
var S=JSON.parse(document.getElementById('d').textContent);
var by={};S.passages.forEach(function(p){by[p.id]=p});
var FONTS={serif:'Georgia,"Times New Roman",serif',sans:'system-ui,-apple-system,"Segoe UI",sans-serif',classic:'"Palatino Linotype",Palatino,"Book Antiqua",serif',mono:'ui-monospace,Menlo,Consolas,"Courier New",monospace'};
var SIZES={s:17,m:19,l:23},SPEEDS={fast:250,normal:500,slow:1000};
var NL=String.fromCharCode(10),cur=S.start,hist=[],busy=false;
var bgm={a:null,key:'',on:true,wait:0};function srcOf(m){return Promise.resolve(m.u)}
__FNS__
var r=document.getElementById('r'),main=document.getElementById('m');
var off=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
document.title=S.title;
function lum(h){return 0.2126*parseInt(h.substr(1,2),16)/255+0.7152*parseInt(h.substr(3,2),16)/255+0.0722*parseInt(h.substr(5,2),16)/255}
function look(p){
  var s=p.style||{},bg=s.bg||'',fg=s.fg||(bg?(lum(bg)>0.55?'#1B2036':'#F4F5FA'):'');
  return {bg:bg,fg:fg,font:FONTS[s.font]||FONTS.serif,size:SIZES[s.size]||19,align:s.align==='center'?'center':'left'};
}
function enter(p){
  var t=p.enter||{};r.className='';
  if(off||!t.type||t.type==='none')return;
  r.style.setProperty('--td',(SPEEDS[t.speed]||500)+'ms');void r.offsetWidth;r.className='t-in-'+t.type;
}
function leave(done){
  var p=by[cur],t=p&&p.exit;
  if(off||!t||!t.type||t.type==='none'){done();return}
  var ms=SPEEDS[t.speed]||500;busy=true;
  r.style.setProperty('--td',ms+'ms');r.className='t-out-'+t.type;
  setTimeout(function(){busy=false;done()},ms);
}
function draw(){
  var p=by[cur];r.textContent='';if(!p)return;
  var l=look(p);
  document.body.style.backgroundColor=l.bg;document.body.style.color=l.fg;
  main.style.fontFamily=l.font;main.style.fontSize=l.size+'px';main.style.textAlign=l.align;main.setAttribute('data-align',l.align);
  var ttl=(cur===S.start?(S.title||''):'').trim(),sbt=(p.subtitle||'').trim();
  if(ttl){var h2=document.createElement('h2');h2.textContent=ttl;if(sbt)h2.className='has-sub';r.appendChild(h2)}
  if(sbt){var sb=document.createElement('p');sb.className='subt';sb.textContent=sbt;r.appendChild(sb)}
  (p.paras||[]).forEach(function(t){if(typeof t==='object'){var el=mkMedia(t);if(el)r.appendChild(el)}else if(t.trim()){var e=document.createElement('p');e.textContent=t.trim();r.appendChild(e)}});
  var box=document.createElement('div');box.className='ch';
  p.choices.forEach(function(c){
    if(!c.to||!by[c.to])return;
    var b=document.createElement('button');b.textContent=c.label||'Continuar';
    b.onclick=function(){if(busy)return;leave(function(){hist.push(cur);cur=c.to;draw();window.scrollTo(0,0)})};
    box.appendChild(b);
  });
  r.appendChild(box);
  if(!p.choices.length){var en=document.createElement('div');en.className='end';en.textContent='Fin';r.appendChild(en)}
  document.getElementById('back').disabled=!hist.length;
  music(p);document.getElementById('mus').hidden=!bgm.a;
  enter(p);
}
document.getElementById('back').onclick=function(){if(busy||!hist.length)return;leave(function(){cur=hist.pop();draw()})};
document.getElementById('again').onclick=function(){if(busy)return;leave(function(){stopM();cur=S.start;hist=[];draw()})};
document.getElementById('mus').onclick=function(){this.textContent='Música: '+(toggleM()?'sí':'no')};
document.addEventListener('pointerdown',kick);
draw();
})();
<\/script></body></html>`;
  return tpl.replace('__TITLE__',function(){return esc(st.title||'Historia')}).replace('__FNS__',function(){return FNS}).replace('__DATA__',function(){return data});
}
function fileName(ext){
  var base=(story.title||'historia').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'historia';
  return base+ext;
}
function saveFile(name,data,msg){
  if(dl){
    dl.save({filename:name,data:data}).then(function(){toast(msg)}).catch(function(e){
      if(e&&e.code==='declined')return;
      toast('No se pudo guardar el archivo');
    });
    return;
  }
  try{ /* descarga estándar del navegador */
    var b=new Blob([data],{type:/\.html$/.test(name)?'text/html':'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
    a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(u)},4000);toast(msg);
  }catch(e){toast('No se pudo guardar el archivo')}
}
function importStory(obj){
  var s=normalize(obj);
  if(!s){toast('Ese archivo no parece un proyecto de Telar');return false}
  snap();story=s;selId=null;renderAll();persist();pull(s);toast('Proyecto abierto. Puedes deshacer.');return true;
}
