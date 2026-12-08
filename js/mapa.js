'use strict';
/* ---------- render: map ---------- */
var DEFS='<defs>'
  +'<marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto" markerUnits="userSpaceOnUse"><path class="ar" d="M0 1L10 5L0 9z"/></marker>'
  +'<marker id="arrh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" orient="auto" markerUnits="userSpaceOnUse"><path class="arh" d="M0 1L10 5L0 9z"/></marker>'
  +'</defs>';
function renderLinks(){
  var m=byId(),cold='',hot='';
  story.passages.forEach(function(p){p.choices.forEach(function(c){
    var t=c.to&&m[c.to];if(!t)return;
    var isHot=(p.id===selId||t.id===selId);
    var d='<path d="'+route(p,t)+'" class="link'+(isHot?' hot':'')+'" marker-end="url(#'+(isHot?'arrh':'arr')+')"/>';
    if(isHot)hot+=d;else cold+=d;
  })});
  linksEl.innerHTML=DEFS+cold+hot;
}
function updateSize(){
  var mx=0,my=0;
  story.passages.forEach(function(p){mx=Math.max(mx,p.x+W);my=Math.max(my,p.y+H)});
  var ww=Math.max(1600,mx+500),wh=Math.max(1000,my+400);
  sizer.style.width=ww*zoom+'px';sizer.style.height=wh*zoom+'px';
  world.style.width=ww+'px';world.style.height=wh+'px';
  world.style.transform='scale('+zoom+')';
  linksEl.setAttribute('width',ww);linksEl.setAttribute('height',wh);
  $('zLabel').textContent=Math.round(zoom*100)+'%';
}
function cardNode(id){for(var i=0;i<cardsEl.children.length;i++)if(cardsEl.children[i].dataset.id===id)return cardsEl.children[i];return null}
function renderCards(){
  cardsEl.textContent='';
  var m=byId();
  story.passages.forEach(function(p){
    var broken=p.choices.some(function(c){return !c.to||!m[c.to]});
    var n=p.choices.length;
    var card=h('div',{class:'card'+(p.id===story.start?' start':'')+(p.id===selId?' sel':''),tabindex:'0',role:'button',
      'aria-label':'Pasaje '+(p.title||'sin título')},[
      h('div',{class:'c-head'},[
        h('div',{class:'c-title',text:p.title||'Sin título'}),
        p.style&&p.style.bg?h('span',{class:'chip',style:'background:'+p.style.bg,title:'Tiene fondo propio'}):null
      ]),
      h('div',{class:'c-text',text:plain(p)||'Sin texto todavía'}),
      h('div',{class:'c-tags'},[
        p.id===story.start?h('span',{class:'tag start',text:'Inicio'}):null,
        !n?h('span',{class:'tag',text:'Final'}):null,
        broken?h('span',{class:'tag warn',text:'Sin destino'}):null,
        p.music&&p.music.mode==='play'?h('span',{class:'tag',text:'♪ música'}):null,
        n?h('span',{class:'count',text:n+(n===1?' elección':' elecciones')}):null
      ])
    ]);
    card.dataset.id=p.id;
    card.style.left=p.x+'px';card.style.top=p.y+'px';
    card.addEventListener('pointerdown',function(e){onCardDown(e,p,card)});
    card.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();selectId(p.id)}});
    cardsEl.appendChild(card);
  });
}
var drag=null;
function onCardDown(e,p,node){
  if(e.button!==undefined&&e.button!==0)return;
  drag={id:p.id,sx:e.clientX,sy:e.clientY,ox:p.x,oy:p.y,moved:false,node:node,p:p};
  try{node.setPointerCapture(e.pointerId)}catch(err){}
  node.addEventListener('pointermove',onCardMove);
  node.addEventListener('pointerup',onCardUp);
  node.addEventListener('pointercancel',onCardUp);
  if(selId!==p.id)selectId(p.id);
}
function onCardMove(e){
  if(!drag)return;
  var dx=(e.clientX-drag.sx)/zoom,dy=(e.clientY-drag.sy)/zoom;
  if(!drag.moved){
    if(Math.hypot(dx,dy)<4)return;
    drag.moved=true;snap();drag.node.classList.add('drag');
  }
  drag.p.x=Math.max(8,Math.round((drag.ox+dx)/8)*8);
  drag.p.y=Math.max(8,Math.round((drag.oy+dy)/8)*8);
  drag.node.style.left=drag.p.x+'px';drag.node.style.top=drag.p.y+'px';
  renderLinks();
}
function onCardUp(e){
  if(!drag)return;
  var n=drag.node;
  n.removeEventListener('pointermove',onCardMove);n.removeEventListener('pointerup',onCardUp);n.removeEventListener('pointercancel',onCardUp);
  n.classList.remove('drag');
  try{n.releasePointerCapture(e.pointerId)}catch(err){}
  if(drag.moved){updateSize();persist()}
  drag=null;
}
function selectId(id,reveal){
  selId=id;
  for(var i=0;i<cardsEl.children.length;i++)cardsEl.children[i].classList.toggle('sel',cardsEl.children[i].dataset.id===id);
  renderLinks();renderPanel();
  if(reveal&&id){var n=cardNode(id);if(n&&n.scrollIntoView)n.scrollIntoView({block:'center',inline:'center'})}
}
wrap.addEventListener('pointerdown',function(e){
  var t=e.target;
  if(t===wrap||t===sizer||t===world||t===cardsEl||t===linksEl||(t.ownerSVGElement===linksEl)){if(selId)selectId(null)}
});
