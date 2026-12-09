'use strict';
/* ---------- data ---------- */
function byId(){var m={};story.passages.forEach(function(p){m[p.id]=p});return m}
function getP(id){for(var i=0;i<story.passages.length;i++)if(story.passages[i].id===id)return story.passages[i];return null}
function newPid(){var id;do{id='p'+(story.n++)}while(getP(id));return id}

function sampleStory(){
  var s=rawSample(),L={
    p1:['#14172B','serif','l','left','fade','slow'],
    p2:['#14172B','serif','m','left','slide','normal'],
    p3:['#12384A','sans','m','left','slide','normal'],
    p4:['#F2D58A','classic','m','left','blur','normal'],
    p5:['#12384A','sans','m','left','up','normal'],
    p6:['#F6F7FB','classic','l','center','zoom','slow'],
    p7:['#0B0D18','classic','l','center','fade','slow']
  };
  var SUB={p1:'Primera noche',p2:'Planta baja',p4:'La cima'};
  s.passages.forEach(function(p){
    p.subtitle=SUB[p.id]||'';
    var k=L[p.id];if(!k)return;
    p.style={bg:k[0],fg:'',font:k[1],size:k[2],align:k[3]};
    p.enter={type:k[4],speed:k[5]};p.exit={type:'fade',speed:'fast'};
  });
  return normalize(s);
}
function rawSample(){
  var cc=1;
  function c(label,to){return {id:'c'+(cc++),label:label,to:to}}
  return {title:'La llave del faro (ejemplo)',start:'p1',n:8,cc:20,passages:[
    {id:'p1',title:'Llegada al muelle',x:56,y:152,text:'La niebla se come el muelle. Al fondo, el faro lleva años apagado, pero esta noche una luz parpadea en lo alto.\n\nTienes un bolso mojado y una sola linterna.',choices:[c('Caminar hacia el faro','p2'),c('Preguntar al pescador','p3')]},
    {id:'p2',title:'La puerta del faro',x:344,y:64,text:'La puerta está entreabierta. Adentro huele a sal y a aceite viejo. Una escalera de caracol sube hasta perderse.',choices:[c('Subir la escalera','p4'),c('Volver al muelle','p1')]},
    {id:'p3',title:'El pescador',x:344,y:264,text:'El pescador no levanta la vista de sus redes.\n\n—Esa luz no es del faro —dice—. Viene de más arriba.',choices:[c('Preguntarle quién la enciende','p5'),c('Subir al faro sin preguntar más','p2')]},
    {id:'p4',title:'La sala de la luz',x:640,y:48,text:'En la cima hay una lámpara de lente enorme y, a su lado, una caja cerrada con una llave dorada colgando. La luz late sola.',choices:[c('Abrir la caja','p6'),c('Apagar la lámpara','p7')]},
    {id:'p5',title:'Lo que sabe el pescador',x:640,y:264,text:'—Nadie —responde—. Pero cada noche de niebla alguien sube y alguien baja. Yo no pregunto.',choices:[c('Subir al faro de todas formas','p2')]},
    {id:'p6',title:'Final: la carta',x:936,y:0,text:'Dentro de la caja hay una carta con tu nombre. La luz se apaga suavemente y entiendes que alguien te esperaba.',choices:[]},
    {id:'p7',title:'Final: la oscuridad',x:936,y:152,text:'Giras la palanca. El faro se apaga y la niebla se cierra sobre el muelle. Desde abajo nadie notará la diferencia.',choices:[]}
  ]};
}
function blankStory(){
  return normalize({title:'Mi historia',start:'p1',passages:[{id:'p1',title:'Inicio',x:80,y:80,text:'',choices:[]}]});
}
function parasOf(p){
  var a=Array.isArray(p.paras)?p.paras.map(normMedia)
    :String(p.text||'').split(/\n{2,}/).map(function(t){return t.replace(/^\s+|\s+$/g,'')}).filter(Boolean);
  return a.length?a:[''];
}
function plain(p){return (p.paras||[]).filter(function(x){return typeof x==='string'}).join(' ').replace(/\s+/g,' ').trim()}
function normalize(o){
  try{
    if(!o||typeof o!=='object'||!Array.isArray(o.passages)||!o.passages.length)return null;
    var seen={},out=[],cc=1;
    o.passages.forEach(function(p,i){
      if(!p||typeof p!=='object')return;
      var id=String(p.id!=null?p.id:'p'+(i+1));if(seen[id])return;seen[id]=1;
      out.push({id:id,title:String(p.title||''),subtitle:String(p.subtitle||''),paras:parasOf(p),
        x:isFinite(p.x)?+p.x:40+i*40,y:isFinite(p.y)?+p.y:40+i*40,
        style:normStyle(p.style),enter:normTrans(p.enter),exit:normTrans(p.exit),music:normMusic(p.music),
        choices:(Array.isArray(p.choices)?p.choices:[]).map(function(c){
          return {id:'c'+(cc++),label:String(c&&c.label||''),to:(c&&c.to!=null)?String(c.to):null};
        })});
    });
    if(!out.length)return null;
    out.forEach(function(p){p.choices.forEach(function(c){if(c.to&&!seen[c.to])c.to=null})});
    var start=out[0].id;
    var T=String(o.title||'Mi historia'),f0=out[0];
    function custom(x){x=String(x).trim();return x!==''&&x!=='Mi historia'&&x!=='Inicio'}
    if(!custom(T)&&custom(f0.title))T=f0.title;
    f0.title=T;
    return {title:T,start:start,n:out.length+1,cc:cc,passages:out};
  }catch(e){return null}
}
function load(){
  try{var raw=localStorage.getItem(KEY);if(raw){var s=normalize(JSON.parse(raw));if(s)return s}}catch(e){}
  return null;
}
function persist(){
  clearTimeout(saveTimer);
  saveTimer=setTimeout(function(){
    try{localStorage.setItem(KEY,JSON.stringify(story));$('saveState').textContent='Guardado en este navegador'}
    catch(e){$('saveState').textContent='No se pudo autoguardar'}
  },250);
}
