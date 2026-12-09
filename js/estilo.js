'use strict';
/* ---------- style and transitions (panel sections) ---------- */
var secOpen={style:false,trans:false,music:false};
var BGS=[['#F6F7FB','Claro'],['#EFE6D2','Papel'],['#F2D58A','Dorado'],['#12384A','Mar'],['#16302B','Bosque'],['#3A1626','Vino'],['#14172B','Noche'],['#000000','Negro']];
var FGS=[['#F4F5FA','Claro'],['#1B2036','Oscuro'],['#F2D58A','Dorado'],['#7FD6C2','Menta']];
var ENTER_L={none:'Ninguna',fade:'Fundido',up:'Sube desde abajo',slide:'Entra desde la derecha',zoom:'Zoom suave',blur:'Desenfoque'};
var EXIT_L={none:'Ninguna',fade:'Fundido',up:'Sube y se va',slide:'Sale hacia la izquierda',zoom:'Zoom suave',blur:'Desenfoque'};
var SPEED_L=[['fast','Rápida'],['normal','Normal'],['slow','Lenta']];
function keepScroll(fn){var s=panel.scrollTop;fn();panel.scrollTop=s}
function field(label,node){return h('div',{class:'field'},[h('span',{text:label}),node])}
function previewBox(p){
  var inner=h('div',{class:'sty-inner'});
  var box=h('div',{class:'sty-preview'},[inner]);
  function paint(){
    var l=look(p);
    box.style.backgroundColor=l.bg||'var(--surface)';box.style.color=l.fg||'var(--ink)';
    inner.style.fontFamily=l.font;inner.style.fontSize=Math.round(l.size*0.8)+'px';
    inner.style.textAlign=l.align;inner.style.lineHeight='1.55';
    inner.textContent='';
    var ttl=(p.id===story.start?(story.title||''):'').trim(),sbt=(p.subtitle||'').trim();
    if(ttl){var e1=h('div',{text:ttl});e1.style.cssText='font-weight:700;font-size:1.25em;line-height:1.2;margin-bottom:'+(sbt?'2px':'8px');inner.appendChild(e1)}
    if(sbt){var e2=h('div',{text:sbt});e2.style.cssText='opacity:.7;font-style:italic;margin-bottom:8px';inner.appendChild(e2)}
    inner.appendChild(h('div',{text:plain(p).slice(0,110)||'Así se verá el texto de este pasaje.'}));
  }
  function replay(kind){
    var t=p[kind];inner.className='sty-inner';
    if(MOTION_OFF||t.type==='none')return;
    var ms=SPEEDS[t.speed]||500;
    inner.style.setProperty('--td',ms+'ms');void inner.offsetWidth;
    inner.className='sty-inner t-'+(kind==='enter'?'in':'out')+'-'+t.type;
    if(kind==='exit')setTimeout(function(){inner.className='sty-inner'},ms+500);
  }
  paint();
  return {box:box,paint:paint,replay:replay};
}
function styleSection(p){
  var st=p.style,pv=previewBox(p);
  function set(key,val){snap();st[key]=val;persist();renderCards();keepScroll(renderPanel)}
  function colorRow(key,presets,autoLabel){
    var row=h('div',{class:'swatches'});
    row.appendChild(h('button',{type:'button',class:'sw auto',text:autoLabel,'aria-pressed':String(!st[key]),onclick:function(){set(key,'')}}));
    presets.forEach(function(c){
      row.appendChild(h('button',{type:'button',class:'sw',title:c[1],'aria-label':c[1],style:'background:'+c[0],'aria-pressed':String(st[key]===c[0]),onclick:function(){set(key,c[0])}}));
    });
    var pick=h('input',{type:'color','aria-label':'Color personalizado'});
    pick.value=st[key]||(key==='bg'?'#ffffff':'#1b2036');
    pick.addEventListener('input',function(){beforeEdit('s'+key+p.id);st[key]=pick.value;pv.paint();renderCards();persist()});
    pick.addEventListener('change',function(){keepScroll(renderPanel)});
    row.appendChild(pick);
    return row;
  }
  function seg(key,opts,label){
    var g=h('div',{class:'segs',role:'group','aria-label':label});
    opts.forEach(function(o){
      g.appendChild(h('button',{type:'button',class:'seg','aria-pressed':String(st[key]===o[0]),style:o[2]||'',text:o[1],onclick:function(){set(key,o[0])}}));
    });
    return g;
  }
  var body=h('div',{class:'sec-body'},[
    pv.box,
    field('Fondo',colorRow('bg',BGS,'Por defecto')),
    field('Color del texto',colorRow('fg',FGS,'Automático')),
    field('Tipografía',seg('font',[
      ['serif','Con serifa','font-family:'+FONTS.serif],
      ['sans','Sin serifa','font-family:'+FONTS.sans],
      ['classic','Clásica','font-family:'+FONTS.classic],
      ['mono','Máquina','font-family:'+FONTS.mono]],'Tipografía')),
    field('Tamaño',seg('size',[['s','Pequeño'],['m','Normal'],['l','Grande']],'Tamaño')),
    field('Alineación',seg('align',[['left','Izquierda'],['center','Centrada']],'Alineación')),
    h('button',{class:'btn sm',type:'button',text:'Aplicar este estilo a todos los pasajes',onclick:function(){
      snap();story.passages.forEach(function(q){q.style=normStyle(st)});
      persist();renderCards();toast('Estilo aplicado a todos los pasajes. Puedes deshacer.');
    }})
  ]);
  var d=h('details',{class:'sec mod'},[h('summary',{text:'Estilo del pasaje'}),body]);
  d.open=secOpen.style;d.addEventListener('toggle',function(){secOpen.style=d.open});
  return d;
}
function transSection(p){
  var pv=previewBox(p);
  function row(kind,labels,title){
    var t=p[kind];
    var type=h('select',{'aria-label':title+': tipo de transición'}),spd=h('select',{'aria-label':title+': velocidad'});
    TTYPES.forEach(function(k){type.appendChild(h('option',{value:k,text:labels[k]}))});
    SPEED_L.forEach(function(s){spd.appendChild(h('option',{value:s[0],text:s[1]}))});
    type.value=t.type;spd.value=t.speed;spd.disabled=t.type==='none';
    type.addEventListener('change',function(){snap();t.type=type.value;spd.disabled=t.type==='none';persist();pv.replay(kind)});
    spd.addEventListener('change',function(){snap();t.speed=spd.value;persist();pv.replay(kind)});
    var see=h('button',{class:'btn sm',type:'button',text:'Ver',onclick:function(){pv.replay(kind)}});
    return field(title,h('div',{class:'two'},[type,spd,see]));
  }
  var body=h('div',{class:'sec-body'},[
    pv.box,
    row('enter',ENTER_L,'Al entrar a este pasaje'),
    row('exit',EXIT_L,'Al salir de este pasaje'),
    h('p',{class:'sub',text:MOTION_OFF?'Tu sistema tiene el movimiento reducido, así que aquí no se ven las animaciones. Quien lea con esa opción tampoco las verá.':'Se ven al jugar y en la historia exportada. Quien tenga activado el movimiento reducido no las verá.'}),
    h('button',{class:'btn sm',type:'button',text:'Aplicar estas transiciones a todos los pasajes',onclick:function(){
      snap();story.passages.forEach(function(q){q.enter=normTrans(p.enter);q.exit=normTrans(p.exit)});
      persist();toast('Transiciones aplicadas a todos los pasajes. Puedes deshacer.');
    }})
  ]);
  var d=h('details',{class:'sec mod'},[h('summary',{text:'Transiciones'}),body]);
  d.open=secOpen.trans;d.addEventListener('toggle',function(){secOpen.trans=d.open});
  return d;
}
function deletePassage(id){
  if(story.passages.length<=1){toast('La historia necesita al menos un pasaje');return}
  snap();
  story.passages=story.passages.filter(function(p){return p.id!==id});
  story.passages.forEach(function(p){p.choices.forEach(function(c){if(c.to===id)c.to=null})});
  if(story.start===id)story.start=story.passages[0].id;
  selId=null;renderAll();persist();toast('Pasaje eliminado. Puedes deshacer.');
}
function renderAll(){
  $('storyTitle').value=story.title;
  renderCards();renderLinks();renderPanel();updateSize();updateUndo();
}
