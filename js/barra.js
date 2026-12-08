'use strict';
/* ---------- toolbar ---------- */
$('storyTitle').addEventListener('input',function(){beforeEdit('title');story.title=this.value;persist()});
$('btnAdd').addEventListener('click',function(){
  snap();
  var cx=(wrap.scrollLeft+wrap.clientWidth/2)/zoom-W/2,cy=(wrap.scrollTop+wrap.clientHeight/2)/zoom-H/2;
  var p=addPassage('Pasaje '+story.n,cx,cy,getP(selId)||getP(story.start));
  selId=p.id;renderAll();persist();
  var f=$('f-title');if(f){f.focus();f.select()}
});
$('btnUndo').addEventListener('click',undo);
$('btnPlay').addEventListener('click',function(){openPlayer(story.start)});
function setZoom(z){
  var cx=(wrap.scrollLeft+wrap.clientWidth/2)/zoom,cy=(wrap.scrollTop+wrap.clientHeight/2)/zoom;
  zoom=z;updateSize();
  wrap.scrollLeft=cx*zoom-wrap.clientWidth/2;wrap.scrollTop=cy*zoom-wrap.clientHeight/2;
}
$('zIn').addEventListener('click',function(){var i=ZOOMS.indexOf(zoom);if(i<ZOOMS.length-1)setZoom(ZOOMS[i+1])});
$('zOut').addEventListener('click',function(){var i=ZOOMS.indexOf(zoom);if(i>0)setZoom(ZOOMS[i-1])});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){
    if(!$('player').hidden)closePlayer();else if(!$('fileModal').hidden)closeFile();else if(selId)selectId(null);
    return;
  }
  var tag=(e.target&&e.target.tagName)||'';
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'&&tag!=='INPUT'&&tag!=='TEXTAREA'&&tag!=='SELECT'){e.preventDefault();undo()}
});
