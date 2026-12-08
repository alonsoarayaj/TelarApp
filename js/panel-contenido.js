'use strict';
/* ---------- panel: origen (enlace o archivo), contenido y música ---------- */
function srcField(m,accept,tag){
  var box=h('div',{class:'mod'});box.style.gap='8px';
  function draw(){
    box.textContent='';
    box.appendChild(h('div',{class:'segs',role:'group','aria-label':'Origen'},[['url','Enlace'],['file','Archivo']].map(function(o){
      return h('button',{type:'button',class:'seg','aria-pressed':String(m.k===o[0]),text:o[1],onclick:function(){if(m.k===o[0])return;snap();m.k=o[0];m.u='';m.id='';m.n='';persist();draw()}})})));
    if(m.k==='url'){
      var t=h('input',{type:'text',placeholder:'https://…','aria-label':'Enlace'});t.value=m.u;
      t.addEventListener('change',function(){var v=t.value.trim();if(v&&!isHttp(v)){toast('El enlace debe empezar con https://');t.value=m.u;return}snap();m.u=v;persist();draw()});
      box.appendChild(t);
    }else{
      var f=h('input',{type:'file',accept:accept,'aria-label':'Archivo'});
      f.addEventListener('change',function(){var file=f.files&&f.files[0];if(!file)return;
        if(file.size>MAXB){toast('El archivo supera los 100 MB');return}
        putFile(file).then(function(id){snap();m.id=id;m.n=file.name;persist();draw()},function(){toast('Este navegador no pudo guardar el archivo. Prueba con un enlace.')})});
      box.appendChild(f);
      if(m.n)box.appendChild(h('span',{class:'sub',text:'Guardado: '+m.n}));
    }
    var el=mkMedia({t:tag,k:m.k,u:m.u,id:m.id,alt:m.alt});
    if(el)box.appendChild(h('div',{class:'mprev'},[el]));
  }
  draw();return box}
var gapOpen='';
function isStr(x){return typeof x==='string'}
function parasModule(p){
  var list=h('div',{class:'paras'}),n=p.paras.length,tn=0;
  function put(i,item){snap();p.paras.splice(i,0,item);gapOpen='';persist();updateCardText(p);keepScroll(renderPanel);
    if(isStr(item)){var ti=p.paras.slice(0,i).filter(isStr).length,tas=panel.querySelectorAll('.paras textarea');if(tas[ti])tas[ti].focus()}}
  function mv(i,d){snap();var j=i+d,t=p.paras[i];p.paras[i]=p.paras[j];p.paras[j]=t;persist();updateCardText(p);keepScroll(renderPanel)}
  function del(i){snap();p.paras.splice(i,1);if(!p.paras.length)p.paras.push('');persist();updateCardText(p);keepScroll(renderPanel)}
  function mk(t){return {t:t,k:'url',u:'',id:'',n:'',alt:''}}
  function gap(i){
    var key=p.id+':'+i;
    if(i!==n&&gapOpen!==key)return h('div',{class:'row gap'},[h('button',{class:'btn xs ghost',type:'button',text:'+','aria-label':'Insertar aquí',onclick:function(){gapOpen=key;keepScroll(renderPanel)}})]);
    return h('div',{class:'row gap'},[
      h('button',{class:'btn xs',type:'button',text:'+ Párrafo',onclick:function(){put(i,'')}}),
      h('button',{class:'btn xs',type:'button',text:'+ Imagen',onclick:function(){put(i,mk('img'))}}),
      h('button',{class:'btn xs',type:'button',text:'+ Video',onclick:function(){put(i,mk('vid'))}})]);
  }
  function head(i,label){return h('div',{class:'para-head'},[
    h('span',{class:'sub',text:label}),
    h('button',{class:'btn xs ghost',type:'button',text:'Subir',disabled:i===0,'aria-label':'Subir: '+label,onclick:function(){mv(i,-1)}}),
    h('button',{class:'btn xs ghost',type:'button',text:'Bajar',disabled:i===n-1,'aria-label':'Bajar: '+label,onclick:function(){mv(i,1)}}),
    h('button',{class:'btn xs ghost',type:'button',text:'Quitar',disabled:n===1&&isStr(p.paras[i]),'aria-label':'Quitar: '+label,onclick:function(){del(i)}})])}
  p.paras.forEach(function(t,i){
    list.appendChild(gap(i));
    if(isStr(t)){tn++;
      var ta=h('textarea',{rows:'3','aria-label':'Párrafo '+tn,placeholder:tn===1?'Escribe lo que lee la persona en este momento de la historia.':'Continúa con otro párrafo…'});
      ta.value=t;ta.addEventListener('input',function(){beforeEdit('x'+p.id+'_'+i);p.paras[i]=ta.value;updateCardText(p);persist()});
      list.appendChild(h('div',{class:'para-row is-text'},[head(i,'Párrafo '+tn),ta]));
    }else{
      var kids=[head(i,t.t==='img'?'Imagen':'Video'),srcField(t,t.t==='img'?'image/*':'video/*',t.t)];
      if(t.t==='img'){var alt=h('input',{type:'text',placeholder:'Descripción breve (opcional)','aria-label':'Descripción de la imagen'});alt.value=t.alt||'';alt.addEventListener('input',function(){beforeEdit('a'+p.id+i);t.alt=alt.value;persist()});kids.push(alt)}
      list.appendChild(h('div',{class:'para-row is-media'},kids));
    }
  });
  list.appendChild(gap(n));
  return mod([h('h3',{text:'Contenido'}),h('p',{class:'sub',text:'Se muestra en este orden. Usa + entre bloques para insertar un párrafo, una imagen o un video.'}),list]);
}
function musicSection(p){
  var m=p.music,body=h('div',{class:'sec-body'});
  body.appendChild(field('Al entrar a este pasaje',h('div',{class:'segs',role:'group','aria-label':'Música'},[['keep','Seguir igual'],['play','Poner música'],['stop','Silencio']].map(function(o){
    return h('button',{type:'button',class:'seg','aria-pressed':String(m.mode===o[0]),text:o[1],onclick:function(){snap();m.mode=o[0];persist();renderCards();keepScroll(renderPanel)}})}))));
  if(m.mode==='play'){
    var lp=h('input',{type:'checkbox'}),vol=h('input',{type:'range',min:'0',max:'1',step:'0.05','aria-label':'Volumen'});
    lp.checked=m.loop;lp.addEventListener('change',function(){snap();m.loop=lp.checked;persist()});
    vol.value=m.vol;vol.addEventListener('input',function(){beforeEdit('v'+p.id);m.vol=+vol.value;persist()});
    body.appendChild(srcField(m,'audio/*','aud'));
    body.appendChild(h('label',{class:'row'},[lp,h('span',{text:'Repetir en bucle'})]));
    body.appendChild(field('Volumen',vol));
    body.appendChild(h('p',{class:'sub',text:'Si el navegador bloquea el sonido al abrir la historia, empieza con el primer toque.'}));
  }else body.appendChild(h('p',{class:'sub',text:m.mode==='keep'?'No cambia lo que suena: si venía música de un pasaje anterior, sigue sin reiniciarse.':'La música se corta al entrar a este pasaje.'}));
  var d=h('details',{class:'sec mod'},[h('summary',{text:'Música'}),body]);
  d.open=secOpen.music;d.addEventListener('toggle',function(){secOpen.music=d.open});
  return d}
