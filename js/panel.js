'use strict';
/* ---------- render: panel ---------- */
function analyze(){
  var m=byId(),bad=[],reach={},q=[story.start],ends=0,links=0;
  reach[story.start]=1;
  story.passages.forEach(function(p){
    if(!p.choices.length)ends++;
    p.choices.forEach(function(c){if(!c.to||!m[c.to])bad.push(p);else links++});
  });
  while(q.length){var p=m[q.pop()];if(!p)continue;p.choices.forEach(function(c){if(c.to&&m[c.to]&&!reach[c.to]){reach[c.to]=1;q.push(c.to)}})}
  var lost=story.passages.filter(function(p){return !reach[p.id]});
  return {bad:bad,lost:lost,ends:ends,links:links};
}
function mod(children,cls){return h('section',{class:'mod'+(cls?' '+cls:'')},children)}
function renderOverview(){
  var a=analyze();
  panel.appendChild(mod([
    h('span',{class:'eyebrow',text:'Historia'}),
    h('div',{class:'stats'},[
      h('div',{class:'stat'},[h('b',{text:String(story.passages.length)}),h('span',{text:'pasajes'})]),
      h('div',{class:'stat'},[h('b',{text:String(a.links)}),h('span',{text:'conexiones'})]),
      h('div',{class:'stat'},[h('b',{text:String(a.ends)}),h('span',{text:a.ends===1?'final':'finales'})])
    ])
  ]));
  panel.appendChild(mod([
    h('h3',{text:'Cómo se usa'}),
    h('ul',{class:'help'},[
      h('li',{text:'Haz clic en un pasaje para escribirlo.'}),
      h('li',{text:'Arrástralo para ordenar el mapa.'}),
      h('li',{text:'La historia muestra su título una sola vez, al comenzar. Cada pasaje puede tener un subtítulo opcional y los párrafos, imágenes y videos que añadas.'}),
      h('li',{text:'Cada elección es un botón con un destino. Se crea desde la lista, sin escribir código.'}),
      h('li',{text:'El primer pasaje es siempre el inicio de la historia.'}),
      h('li',{text:'Un pasaje sin elecciones es un final.'})
    ])
  ]));
  var box=h('div',{class:'issues'});
  a.bad.filter(function(p,i,arr){return arr.indexOf(p)===i}).forEach(function(p){
    box.appendChild(h('button',{class:'link-btn',type:'button',onclick:function(){selectId(p.id,true)}},[
      h('span',{text:p.title||'Sin título'}),h('small',{text:'Tiene una elección sin destino'})]));
  });
  a.lost.forEach(function(p){
    box.appendChild(h('button',{class:'link-btn',type:'button',onclick:function(){selectId(p.id,true)}},[
      h('span',{text:p.title||'Sin título'}),h('small',{text:'No se llega desde el inicio'})]));
  });
  if(!box.children.length)box.appendChild(h('div',{class:'ok',text:'Todo conectado: cada elección tiene destino y se llega a todos los pasajes desde el inicio.'}));
  panel.appendChild(mod([h('h3',{text:'Revisión'}),box]));
}
function updateCardText(p){
  var n=cardNode(p.id);if(n){var t=n.querySelector('.c-text');if(t)t.textContent=plain(p)||'Sin texto todavía'}
}
function renderPanel(){
  panel.textContent='';
  var p=selId&&getP(selId);
  panel.classList.toggle('empty',!p);
  if(!p){renderOverview();return}
  panel.appendChild(mod([h('div',{class:'p-head'},[
    h('span',{class:'eyebrow',text:'Pasaje'}),
    p.id===story.start?h('span',{class:'tag start',text:'Inicio'}):null,
    h('button',{class:'btn sm',type:'button',text:'Cerrar',onclick:function(){selectId(null)}})
  ])]));

  var title=h('input',{type:'text',id:'f-title',placeholder:'Nombre del pasaje'});title.value=p.title;
  title.addEventListener('input',function(){beforeEdit('t'+p.id);p.title=title.value;if(p.id===story.start){story.title=title.value;$('storyTitle').value=title.value}renderCards();renderLinks();persist()});
  var sub=h('input',{type:'text',id:'f-sub',placeholder:'Opcional. Por ejemplo «Capítulo 1» o una frase breve'});sub.value=p.subtitle||'';
  sub.addEventListener('input',function(){beforeEdit('u'+p.id);p.subtitle=sub.value;persist()});
  panel.appendChild(mod([
    h('h3',{text:'Encabezado'}),
    h('label',{class:'field'},[h('span',{text:p.id===story.start?'Título de la historia (se muestra una sola vez, al comenzar)':'Nombre del pasaje (solo para el mapa; no se muestra al leer)'}),title]),
    h('label',{class:'field'},[h('span',{text:'Subtítulo (opcional)'}),sub])
  ]));

  panel.appendChild(parasModule(p));

  var list=h('div',{class:'choices-list'});
  p.choices.forEach(function(c,i){
    var lab=h('input',{type:'text',placeholder:'Texto del botón, por ejemplo «Abrir la puerta»','aria-label':'Texto de la elección '+(i+1)});lab.value=c.label;
    lab.addEventListener('input',function(){beforeEdit('c'+c.id);c.label=lab.value;persist()});
    var sel=h('select',{'aria-label':'Destino de la elección '+(i+1)});
    sel.appendChild(h('option',{value:'',text:'Elegir destino…'}));
    story.passages.forEach(function(q){sel.appendChild(h('option',{value:q.id,text:q.title||'Sin título'}))});
    sel.appendChild(h('option',{value:'__new__',text:'+ Crear pasaje nuevo'}));
    sel.value=c.to&&getP(c.to)?c.to:'';
    sel.addEventListener('change',function(){
      snap();
      if(sel.value==='__new__'){
        var np=addPassage(c.label.trim()||'Pasaje '+story.n,p.x+W+90,p.y+i*40,p);
        c.to=np.id;toast('Pasaje nuevo creado a la derecha');
      }else c.to=sel.value||null;
      renderAll();persist();
    });
    var del=h('button',{class:'btn sm',type:'button',text:'Quitar','aria-label':'Quitar la elección '+(i+1),onclick:function(){
      snap();p.choices.splice(i,1);renderAll();persist();
    }});
    list.appendChild(h('div',{class:'choice'},[lab,sel,del]));
  });
  panel.appendChild(mod([
    h('h3',{text:'Elecciones'}),
    h('p',{class:'sub',text:p.choices.length?'Cada elección aparece como un botón al final del pasaje.':'Sin elecciones, este pasaje es un final.'}),
    list,
    h('div',{},[h('button',{class:'btn',type:'button',text:'+ Añadir elección',onclick:function(){
      snap();p.choices.push({id:'c'+(story.cc++),label:'',to:null});renderAll();persist();
      var ins=panel.querySelectorAll('.choice input');if(ins.length)ins[ins.length-1].focus();
    }})])
  ]));

  panel.appendChild(styleSection(p));
  panel.appendChild(transSection(p));
  panel.appendChild(musicSection(p));

  var foot=h('div',{class:'panel-foot'});
  foot.appendChild(h('button',{class:'btn',type:'button',text:'Probar desde aquí',onclick:function(){openPlayer(p.id)}}));
  var delBtn=h('button',{class:'btn danger',type:'button',text:'Eliminar pasaje'});
  var armed=false,armTimer=null;
  delBtn.addEventListener('click',function(){
    if(!armed){armed=true;delBtn.textContent='¿Seguro? Eliminar';armTimer=setTimeout(function(){armed=false;delBtn.textContent='Eliminar pasaje'},4000);return}
    clearTimeout(armTimer);deletePassage(p.id);
  });
  foot.appendChild(delBtn);
  panel.appendChild(mod([h('h3',{text:'Acciones'}),foot]));
}
