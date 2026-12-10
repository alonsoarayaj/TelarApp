'use strict';
var W=206,H=118,KEY='telar:story:v1';
var story=null,selId=null,zoom=1,undoStack=[],lastKey=null,lastAt=0,saveTimer=null,toastTimer=null,dl=null;
/* Supabase: aquí se guardan las historias publicadas (aparecen en «Recientes» de Telar). */
var SUPABASE_URL='https://qxjlsdemrmdazpurirtd.supabase.co',SUPABASE_KEY='sb_publishable_pib7hj2GDRmXbiQ8sPpJwg_IbdnajHn';
var supabaseClient=window.supabase&&window.supabase.createClient?window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
var ZOOMS=[0.5,0.65,0.8,1,1.25,1.5];
var FONTS={serif:'Georgia,"Times New Roman",serif',sans:'system-ui,-apple-system,"Segoe UI",sans-serif',classic:'"Palatino Linotype",Palatino,"Book Antiqua",serif',mono:'ui-monospace,Menlo,Consolas,"Courier New",monospace'};
var SIZES={s:17,m:19,l:23},SPEEDS={fast:250,normal:500,slow:1000};
var TTYPES=['none','fade','up','slide','zoom','blur'];
var MOTION_OFF=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function isHex(s){return typeof s==='string'&&/^#[0-9a-fA-F]{6}$/.test(s)}
function normStyle(s){s=s||{};return {bg:isHex(s.bg)?s.bg:'',fg:isHex(s.fg)?s.fg:'',font:FONTS[s.font]?s.font:'serif',size:SIZES[s.size]?s.size:'m',align:s.align==='center'?'center':'left'}}
function normTrans(t){t=t||{};return {type:TTYPES.indexOf(t.type)>=0?t.type:'none',speed:SPEEDS[t.speed]?t.speed:'normal'}}
function lum(h){return 0.2126*parseInt(h.substr(1,2),16)/255+0.7152*parseInt(h.substr(3,2),16)/255+0.0722*parseInt(h.substr(5,2),16)/255}
function look(p){
  var s=p.style||{},bg=s.bg||'',fg=s.fg||(bg?(lum(bg)>0.55?'#1B2036':'#F4F5FA'):'');
  return {bg:bg,fg:fg,font:FONTS[s.font]||FONTS.serif,size:SIZES[s.size]||19,align:s.align==='center'?'center':'left'};
}
function $(id){return document.getElementById(id)}
var wrap=$('wrap'),sizer=$('sizer'),world=$('world'),linksEl=$('links'),cardsEl=$('cards'),panel=$('panel');

function h(tag,props,kids){
  var e=document.createElement(tag);
  if(props)for(var k in props){var v=props[k];
    if(k==='class')e.className=v;
    else if(k==='text')e.textContent=v;
    else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);
    else if(v===true)e.setAttribute(k,'');
    else if(v!==false&&v!=null)e.setAttribute(k,v);
  }
  (kids||[]).forEach(function(c){if(c)e.appendChild(typeof c==='string'?document.createTextNode(c):c)});
  return e;
}
function toast(msg){
  var t=$('toast');t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){t.hidden=true},2600);
}
