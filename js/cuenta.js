'use strict';
/* ---------- cuenta (Supabase Auth) ----------
   La sesión se comparte con la página principal: ambas viven en el mismo
   dominio y usan el mismo proyecto de Supabase. */
var sb=null,acUser=null,acWaiting=false,acArmed=false,acTimer=null;
try{
  if(window.supabase&&window.supabase.createClient){
    sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  }
}catch(e){sb=null}
function userLabel(u){var m=(u&&u.user_metadata)||{};return m.username||m.full_name||m.name||(u&&u.email)||'Mi cuenta'}
function paintAccount(session){
  acUser=(session&&session.user)||null;acArmed=false;clearTimeout(acTimer);
  var b=$('btnAccount');
  b.textContent=acUser?userLabel(acUser):'Iniciar sesión';
  b.title=acUser?'Tu cuenta. Haz clic para cerrar sesión':'Iniciar sesión para publicar';
}
function acNote(msg,kind){var m=$('acMsg');m.textContent=msg||'';m.dataset.kind=kind||'error'}
function openAccount(msg){
  $('acTitle').textContent=msg||'Inicia sesión';
  acNote('');$('accountModal').hidden=false;$('acEmail').focus();
}
function closeAccount(){$('accountModal').hidden=true;acWaiting=false;acNote('');$('acPass').value=''}
function acBusy(on){$('acLogin').disabled=$('acGoogle').disabled=on;$('acLogin').textContent=on?'Un momento…':'Iniciar sesión'}
function acLogin(){
  if(!sb){acNote('No se pudo cargar el servicio de cuentas. Recarga la página.');return}
  var email=$('acEmail').value.trim(),pass=$('acPass').value;
  if(!email||!pass){acNote('Completa tu correo y contraseña.');return}
  acBusy(true);
  sb.auth.signInWithPassword({email:email,password:pass}).then(function(r){
    acBusy(false);
    if(r.error){acNote(r.error.message||'No se pudo iniciar sesión.');return}
    var again=acWaiting;closeAccount();toast('Sesión iniciada');
    if(again)publishNow(r.data.session);
  },function(){acBusy(false);acNote('Sin conexión. Inténtalo de nuevo.')});
}
$('acLogin').addEventListener('click',acLogin);
$('acPass').addEventListener('keydown',function(e){if(e.key==='Enter')acLogin()});
$('acClose').addEventListener('click',closeAccount);
$('accountModal').addEventListener('pointerdown',function(e){if(e.target===$('accountModal'))closeAccount()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('accountModal').hidden)closeAccount()});
$('acGoogle').addEventListener('click',function(){
  if(!sb){acNote('No se pudo cargar el servicio de cuentas. Recarga la página.');return}
  sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}}).then(function(r){
    if(r.error)acNote(r.error.message)
  });
});
$('btnAccount').addEventListener('click',function(){
  var b=this;
  if(!acUser){acWaiting=false;openAccount('Inicia sesión');return}
  if(!acArmed){acArmed=true;b.textContent='¿Cerrar sesión?';acTimer=setTimeout(function(){paintAccount({user:acUser})},4000);return}
  clearTimeout(acTimer);acArmed=false;
  sb.auth.signOut().then(function(){toast('Sesión cerrada')});
});
if(sb){
  sb.auth.getSession().then(function(r){paintAccount(r&&r.data&&r.data.session)});
  sb.auth.onAuthStateChange(function(_e,session){paintAccount(session)});
}
