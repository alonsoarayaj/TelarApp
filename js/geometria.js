'use strict';
/* ---------- geometry ---------- */
function overlaps(x,y,skipId){
  for(var i=0;i<story.passages.length;i++){var p=story.passages[i];
    if(p.id===skipId)continue;
    if(Math.abs(p.x-x)<W+16&&Math.abs(p.y-y)<H+16)return true}
  return false;
}
function findFree(x,y){
  x=Math.max(8,Math.round(x/8)*8);y=Math.max(8,Math.round(y/8)*8);
  for(var r=0;r<9;r++)for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++){
    if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
    var cx=x+dx*(W+28),cy=y+dy*(H+28);
    if(cx>=8&&cy>=8&&!overlaps(cx,cy))return {x:cx,y:cy};
  }
  return {x:x,y:y};
}
function addPassage(title,x,y,inherit){
  var spot=findFree(x,y);
  var p={id:newPid(),title:title,subtitle:'',paras:[''],x:spot.x,y:spot.y,choices:[],
    style:normStyle(inherit&&inherit.style),enter:normTrans(inherit&&inherit.enter),exit:normTrans(inherit&&inherit.exit),music:normMusic()};
  story.passages.push(p);return p;
}
function route(s,t){
  var d;
  if(s===t){
    var x1=s.x+W*0.72,x2=s.x+W*0.28,y=s.y;
    return 'M'+x1+' '+y+' C'+x1+' '+(y-58)+' '+x2+' '+(y-58)+' '+x2+' '+(y-3);
  }
  var sc={x:s.x+W/2,y:s.y+H/2},tc={x:t.x+W/2,y:t.y+H/2},dx=tc.x-sc.x,dy=tc.y-sc.y;
  var off=s.id<t.id?-7:7,a,b,k,dir;
  if(Math.abs(dx)>=Math.abs(dy)*1.1){
    dir=dx>=0?1:-1;
    a={x:s.x+(dir>0?W:0),y:sc.y+off};b={x:t.x+(dir>0?0:W)-dir*3,y:tc.y+off};
    k=Math.max(40,Math.abs(b.x-a.x)/2);
    d='M'+a.x+' '+a.y+' C'+(a.x+dir*k)+' '+a.y+' '+(b.x-dir*k)+' '+b.y+' '+b.x+' '+b.y;
  }else{
    dir=dy>=0?1:-1;
    a={x:sc.x+off,y:s.y+(dir>0?H:0)};b={x:tc.x+off,y:t.y+(dir>0?0:H)-dir*3};
    k=Math.max(40,Math.abs(b.y-a.y)/2);
    d='M'+a.x+' '+a.y+' C'+a.x+' '+(a.y+dir*k)+' '+b.x+' '+(b.y-dir*k)+' '+b.x+' '+b.y;
  }
  return d;
}
