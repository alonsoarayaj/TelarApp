'use strict';
/* ---------- tema claro / oscuro ---------- */
var TKEY='telar:theme';
var SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var MOON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function curTheme(){var t=document.documentElement.getAttribute('data-theme');return t||((window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light')}
function applyTheme(t,save){
  document.documentElement.setAttribute('data-theme',t);
  $('btnTheme').innerHTML=(t==='dark'?SUN:MOON);$('btnTheme').setAttribute('data-mode',t);$('btnTheme').setAttribute('aria-label',t==='dark'?'Cambiar a modo claro':'Cambiar a modo oscuro');$('btnTheme').setAttribute('title',t==='dark'?'Modo claro':'Modo oscuro');
  if(save){try{localStorage.setItem(TKEY,t)}catch(e){}}
}
$('btnTheme').addEventListener('click',function(){applyTheme(curTheme()==='dark'?'light':'dark',true)});
(function(){var t=null;try{t=localStorage.getItem(TKEY)}catch(e){}applyTheme(t==='dark'||t==='light'?t:curTheme(),false)})();
