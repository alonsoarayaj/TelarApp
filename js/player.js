'use strict';
/* ---------- player ---------- */
var play={cur:null,hist:[]},busy=false;
function applyLook(stage,reader,p){
  var l=look(p);
  stage.style.backgroundColor=l.bg;stage.style.color=l.fg;
  reader.style.fontFamily=l.font;reader.style.fontSize=l.size+'px';reader.style.textAlign=l.align;
  reader.setAttribute('data-align',l.align);
}
function runIn(el,p){
  var t=p.enter||{type:'none'};el.className='reader';
  if(MOTION_OFF||t.type==='none')return;
  el.style.setProperty('--td',(SPEEDS[t.speed]||500)+'ms');void el.offsetWidth;
  el.className='reader t-in-'+t.type;
}
function leave(done){
  var cur=getP(play.cur),t=cur&&cur.exit;
  if(MOTION_OFF||!t||t.type==='none'){done();return}
  var ms=SPEEDS[t.speed]||500,el=$('reader');busy=true;
  el.style.setProperty('--td',ms+'ms');el.className='reader t-out-'+t.type;
  setTimeout(function(){busy=false;done()},ms);
}
function openPlayer(startId){
  stopM();play.hist=[];play.cur=startId||story.start;busy=false;
  $('player').hidden=false;drawPlayer();$('plClose').focus();
}
function closePlayer(){stopM();$('player').hidden=true}
function drawPlayer(){
  var p=getP(play.cur),r=$('reader');r.textContent='';
  if(!p){r.appendChild(h('p',{class:'para',text:'Este pasaje ya no existe.'}));return}
  $('plWhere').textContent='Probando: '+(p.title||'Sin título');
  applyLook($('stage'),r,p);
  var any=false;
  var ttl=(p.id===story.start?(story.title||''):'').trim(),sbt=(p.subtitle||'').trim();
  if(ttl)r.appendChild(h('h2',{class:'p-title'+(sbt?' has-sub':''),text:ttl}));
  if(sbt)r.appendChild(h('p',{class:'p-sub',text:sbt}));
  p.paras.forEach(function(t){if(typeof t==='object'){var el=mkMedia(t);if(el){any=true;r.appendChild(el)}}else if(t.trim()){any=true;r.appendChild(h('p',{class:'para',text:t.trim()}))}});
  if(!any)r.appendChild(h('p',{class:'para',style:'color:var(--ink-2)',text:'(Este pasaje todavía no tiene texto.)'}));
  var box=h('div',{class:'reader-choices'});
  p.choices.forEach(function(c){
    var dest=c.to&&getP(c.to);
    var b=h('button',{class:'choice-btn',type:'button',text:c.label.trim()||'(elección sin texto)',disabled:!dest,title:dest?'':'Esta elección no tiene destino'});
    if(dest)b.addEventListener('click',function(){
      if(busy)return;
      leave(function(){play.hist.push(play.cur);play.cur=dest.id;drawPlayer();$('stage').scrollTop=0});
    });
    box.appendChild(b);
  });
  r.appendChild(box);
  if(!p.choices.length)r.appendChild(h('p',{class:'the-end',text:'Fin'}));
  $('plBack').disabled=!play.hist.length;
  runIn(r,p);
  music(p);$('plMusic').hidden=!bgm.a;
}
$('plClose').addEventListener('click',closePlayer);
$('plBack').addEventListener('click',function(){if(busy||!play.hist.length)return;leave(function(){play.cur=play.hist.pop();drawPlayer();$('stage').scrollTop=0})});
$('plRestart').addEventListener('click',function(){if(busy)return;leave(function(){stopM();play.hist=[];play.cur=story.start;drawPlayer();$('stage').scrollTop=0})});
