// Let's Talk Spanish — Hablemos v0.5 bootstrap.
'use strict';
(function(H){
H.enter=function(){
 const name=document.querySelector('#player-name').value.trim();if(name)H.state.name=name;H.save();
 document.querySelector('#welcome').style.display='none';H.showTab('map');H.announce('Welcome to Hablemos');
};
async function init(){
 try{
  await H.loadData();H.renderAll();H.recordMetric('session');H.renderMissions();
  if(H.state.name)document.querySelector('#player-name').value=H.state.name;
  if('serviceWorker' in navigator){try{await navigator.serviceWorker.register('./sw.js')}catch(e){}}
 }catch(e){
  document.querySelector('#map').innerHTML='<p class="notice">Could not load app data. Serve this folder over HTTP and reload. '+H.esc(e.message)+'</p>';
 }
}
document.addEventListener('DOMContentLoaded',init);
})(window.Hablemos);
